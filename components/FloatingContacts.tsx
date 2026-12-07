'use client'

import { Phone } from 'lucide-react'

/**
 * Floating contact shortcuts (hotline, Zalo, Messenger).
 *
 * Compact round buttons stacked in the bottom-right corner so they never cover
 * page content or CTAs on phones. On hover-capable screens the label slides out
 * to the left. Icons are inline (no hotlinked images), so they always render.
 */

interface ContactButtonProps {
  href: string
  label: string
  backgroundColor: string
  external?: boolean
  /** Only the primary action pulses, to draw attention without visual noise. */
  ripple?: string
  children: React.ReactNode
}

function ContactButton({ href, label, backgroundColor, external, ripple, children }: ContactButtonProps) {
  return (
    <a
      href={href}
      aria-label={label}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="group relative flex items-center justify-end"
    >
      {/* Label: hidden on touch screens, slides out on hover/focus elsewhere */}
      <span
        className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-sm font-semibold opacity-0 shadow-lg transition-all duration-200 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 md:block"
        style={{ color: '#1a0a00' }}
      >
        {label}
      </span>

      <span className="relative inline-flex">
        {ripple && (
          <span
            aria-hidden
            className="absolute inset-0 rounded-full animate-float-ripple"
            style={{ backgroundColor: ripple }}
          />
        )}
        <span
          className="relative flex size-12 md:size-14 items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform duration-200 group-hover:scale-105"
          style={{ backgroundColor }}
        >
          {children}
        </span>
      </span>
    </a>
  )
}

function MessengerIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-6 md:size-7">
      <path
        fill="#ffffff"
        d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.14.26.35.27.57l.05 1.78c.02.57.6.94 1.12.71l1.98-.87c.17-.08.36-.09.53-.04.91.25 1.88.38 2.91.38 5.64 0 10-4.13 10-9.7S17.64 2 12 2z"
      />
      <path
        fill="#0084ff"
        d="m5.99 14.54 2.94-4.66c.47-.74 1.47-.93 2.17-.4l2.34 1.75c.21.16.51.16.72 0l3.16-2.4c.42-.32.97.18.69.63l-2.94 4.66c-.47.74-1.47.93-2.17.4l-2.34-1.75a.6.6 0 0 0-.72 0l-3.16 2.4c-.42.32-.97-.18-.69-.63z"
      />
    </svg>
  )
}

export function FloatingContacts() {
  return (
    <div className="fixed z-50 bottom-4 right-3 sm:bottom-6 sm:right-6 flex flex-col items-end gap-3">
      <ContactButton
        href="https://www.facebook.com/share/1BLqoquDQi/?mibextid=wwXIfr"
        label="Chat Messenger"
        backgroundColor="#0084ff"
        external
      >
        <MessengerIcon />
      </ContactButton>

      <ContactButton href="https://zalo.me/0938013789" label="Chat Zalo" backgroundColor="#0068ff" external>
        <span className="text-[13px] md:text-sm font-bold leading-none text-white">Zalo</span>
      </ContactButton>

      <ContactButton
        href="tel:0938013789"
        label="Gọi 0938 013 789"
        backgroundColor="#10b981"
        ripple="rgba(16,185,129,0.4)"
      >
        <Phone className="size-5 md:size-6 text-white animate-float-shake" strokeWidth={2.5} />
      </ContactButton>
    </div>
  )
}
