/**
 * Contact form: input validation and email formatting.
 * Pure functions (no I/O) so they can be tested on their own; sending lives in
 * app/api/contact/route.ts.
 */

export interface ContactMessage {
  name: string
  phone: string
  email: string
  message: string
}

export const CONTACT_LIMITS = { name: 100, phone: 20, email: 254, message: 5000 } as const

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[\d\s.\-()]+$/
// Control characters (incl. CR/LF) — stripped from single-line fields to block header injection.
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/g

const field = (raw: unknown) => (typeof raw === 'string' ? raw : '')
const singleLine = (raw: unknown) => field(raw).replace(CONTROL_CHARS, ' ').replace(/\s+/g, ' ').trim()

/** True when the hidden honeypot field was filled in (bots fill every input; people never see it). */
export function isSpam(body: Record<string, unknown>): boolean {
  return field(body.website).trim() !== ''
}

/** Validates and normalizes the form. Error messages are Vietnamese, shown to the visitor. */
export function validateContact(body: Record<string, unknown>): { data: ContactMessage } | { error: string } {
  const name = singleLine(body.name)
  const phone = singleLine(body.phone)
  const email = singleLine(body.email)
  // Keep line breaks in the message, drop other control characters, normalise CRLF.
  const message = field(body.message)
    .replace(/\r\n?/g, '\n')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')
    .trim()

  if (!name) return { error: 'Vui lòng nhập tên của bạn.' }
  if (name.length > CONTACT_LIMITS.name) return { error: `Tên tối đa ${CONTACT_LIMITS.name} ký tự.` }

  const digits = phone.replace(/\D/g, '').length
  if (!phone || phone.length > CONTACT_LIMITS.phone || !PHONE_RE.test(phone) || digits < 9 || digits > 15) {
    return { error: 'Số điện thoại không hợp lệ.' }
  }

  if (!email || email.length > CONTACT_LIMITS.email || !EMAIL_RE.test(email)) {
    return { error: 'Email không hợp lệ.' }
  }

  if (message.length > CONTACT_LIMITS.message) {
    return { error: `Tin nhắn tối đa ${CONTACT_LIMITS.message} ký tự.` }
  }

  return { data: { name, phone, email, message } }
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

/** Subject, plain-text and HTML bodies for the notification email sent to the shop. */
export function formatContactEmail(m: ContactMessage) {
  const message = m.message || '(Không có nội dung)'
  const subject = `[Website] Liên hệ mới từ ${m.name}`
  const text = [
    'Bạn có tin nhắn mới từ form liên hệ trên website.',
    '',
    `Tên: ${m.name}`,
    `Số điện thoại: ${m.phone}`,
    `Email: ${m.email}`,
    '',
    'Tin nhắn:',
    message,
    '',
    '— Bấm "Trả lời" để trả lời trực tiếp cho khách.',
  ].join('\n')

  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 12px 6px 0;color:#8a6a40;white-space:nowrap">${label}</td><td style="padding:6px 0;color:#1a0a00"><strong>${escapeHtml(value)}</strong></td></tr>`
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">
<p>Bạn có tin nhắn mới từ form liên hệ trên website.</p>
<table style="border-collapse:collapse">${row('Tên', m.name)}${row('Số điện thoại', m.phone)}${row('Email', m.email)}</table>
<p style="margin:16px 0 4px;color:#8a6a40">Tin nhắn:</p>
<div style="white-space:pre-line;padding:12px;background:#fdf8f3;border:1px solid #e8d5b0;border-radius:8px">${escapeHtml(message)}</div>
<p style="color:#8a6a40;font-size:13px">Bấm "Trả lời" để trả lời trực tiếp cho khách.</p>
</div>`

  return { subject, text, html }
}
