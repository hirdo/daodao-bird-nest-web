import { formatContactEmail, isSpam, validateContact } from '@/lib/contact'

/**
 * Contact form endpoint: validates the message and emails it to the shop via
 * Resend's HTTP API (https://resend.com), sending from an address on the
 * shop's own verified domain.
 *
 * Env:
 *   RESEND_API_KEY  – Resend API key (secret, server-side only)
 *   CONTACT_FROM    – sender on the verified domain, e.g. noreply@yensaomuoithietdaodao.com
 *                     (or "Name <noreply@…>")
 *   CONTACT_TO      – optional recipient, defaults to the shop's Gmail
 */

const DEFAULT_RECIPIENT = 'yensaomuoithiet.daodao@gmail.com'
const SENDER_NAME = 'Website Yến Sào Mười Thiết'
// Same override the official Resend SDK honours; leave unset in production.
const RESEND_API_URL = `${process.env.RESEND_BASE_URL || 'https://api.resend.com'}/emails`
const SEND_TIMEOUT_MS = 10_000

const NOT_CONFIGURED =
  'Chức năng gửi tin nhắn chưa sẵn sàng. Vui lòng gọi 0938 013 789 hoặc nhắn Zalo cho chúng tôi.'
const SEND_FAILED = 'Không gửi được tin nhắn. Vui lòng thử lại hoặc gọi 0938 013 789.'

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

  const apiKey = process.env.RESEND_API_KEY
  const fromEnv = process.env.CONTACT_FROM?.trim()
  if (!apiKey || !fromEnv) {
    console.error('Contact form: RESEND_API_KEY / CONTACT_FROM are not set')
    return Response.json({ error: NOT_CONFIGURED }, { status: 503 })
  }

  const { subject, text, html } = formatContactEmail(result.data)
  const payload = {
    from: fromEnv.includes('<') ? fromEnv : `${SENDER_NAME} <${fromEnv}>`,
    // The recipient is fixed server-side; the visitor's address only goes in Reply-To
    // (plain address: it is validated and has no spaces, unlike a free-text display name).
    to: [process.env.CONTACT_TO || DEFAULT_RECIPIENT],
    reply_to: result.data.email,
    subject,
    text,
    html,
  }

  try {
    const res = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    })
    if (!res.ok) {
      // Resend errors are JSON: { name, statusCode, message } — e.g. an unverified domain.
      const detail = await res.text().catch(() => '')
      console.error(`Contact form: Resend responded ${res.status}: ${detail.slice(0, 500)}`)
      return Response.json({ error: SEND_FAILED }, { status: 502 })
    }
  } catch (err) {
    console.error('Contact form: request to Resend failed', err)
    return Response.json({ error: SEND_FAILED }, { status: 502 })
  }

  return Response.json({ ok: true })
}
