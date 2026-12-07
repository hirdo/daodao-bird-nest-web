import nodemailer, { type Transporter } from 'nodemailer'
import { formatContactEmail, isSpam, validateContact } from '@/lib/contact'

// nodemailer needs Node APIs (sockets/TLS), not the Edge runtime.
export const runtime = 'nodejs'

const DEFAULT_RECIPIENT = 'yensaomuoithiet.daodao@gmail.com'
const NOT_CONFIGURED =
  'Chức năng gửi tin nhắn chưa sẵn sàng. Vui lòng gọi 0938 013 789 hoặc nhắn Zalo cho chúng tôi.'

// ── Best-effort rate limit: 5 messages / 10 minutes per IP ─────────────────
// In-memory, so on serverless it is per instance; enough to stop casual abuse.
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, number[]>()

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent)
    return true
  }
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 1000) {
    // Drop IPs with no recent activity so the map cannot grow without bound.
    for (const [key, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key)
  }
  return false
}

// ── SMTP transport (Gmail by default), created once per instance ───────────
let transporter: Transporter | null = null

function getTransporter(): Transporter | null {
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  if (!user || !pass) return null
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 465)
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: { user, pass },
    })
  }
  return transporter
}

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    const parsed = await request.json()
    if (!parsed || typeof parsed !== 'object') throw new Error('not an object')
    body = parsed as Record<string, unknown>
  } catch {
    return Response.json({ error: 'Dữ liệu gửi lên không hợp lệ.' }, { status: 400 })
  }

  // Bots fill the hidden honeypot field: answer "ok" so they don't retry, but send nothing.
  if (isSpam(body)) return Response.json({ ok: true })

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (rateLimited(ip)) {
    return Response.json(
      { error: 'Bạn đã gửi quá nhiều tin nhắn. Vui lòng thử lại sau ít phút.' },
      { status: 429 }
    )
  }

  const result = validateContact(body)
  if ('error' in result) return Response.json({ error: result.error }, { status: 400 })

  const mailer = getTransporter()
  if (!mailer) {
    console.error('Contact form: SMTP_USER / SMTP_PASS are not set')
    return Response.json({ error: NOT_CONFIGURED }, { status: 503 })
  }

  const { subject, text, html } = formatContactEmail(result.data)
  try {
    await mailer.sendMail({
      // CONTACT_FROM is needed when the SMTP login is not an email address (e.g. Resend: user "resend").
      from: { name: 'Website Yến Sào Mười Thiết', address: process.env.CONTACT_FROM || process.env.SMTP_USER! },
      to: process.env.CONTACT_TO || DEFAULT_RECIPIENT,
      // The recipient is fixed server-side; the visitor's address only goes in Reply-To.
      replyTo: { name: result.data.name, address: result.data.email },
      subject,
      text,
      html,
    })
  } catch (err) {
    console.error('Contact form: sending failed', err)
    return Response.json(
      { error: 'Không gửi được tin nhắn. Vui lòng thử lại hoặc gọi 0938 013 789.' },
      { status: 502 }
    )
  }

  return Response.json({ ok: true })
}
