import type { Metadata, Viewport } from 'next'
import { Noto_Sans } from 'next/font/google'
import { SpeedInsights } from "@vercel/speed-insights/next"
import './globals.css'

// The site's font (Noto Sans), self-hosted by next/font: no render-blocking request to
// Google at runtime, and every visitor gets it (with the Vietnamese subset) even if the
// font isn't installed on their device.
const notoSans = Noto_Sans({
  variable: '--font-noto-sans',
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Yến Sào Mười Thiết Đào Đào',
  description: "Sản phẩm yến sào cao cấp của Việt Nam",
  alternates: {
    canonical: 'https://yensaomuoithietdaodao.com/',
  },
  icons: {
    icon: [
      {
        url: '/logo_transparent.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/logo_transparent.png',
        media: '(prefers-color-scheme: dark)',
      },
    ],
    apple: '/logo_transparent.png',
    shortcut: '/logo_transparent.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#c8922a',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={notoSans.variable} style={{ backgroundColor: '#fdf8f3' }}>
      <meta name="google-site-verification" content="58yA90eR6HwpV9UzMPiKFK5bLNZjC_wbel6ZEf7WfTI" />
      <body style={{ backgroundColor: '#fdf8f3', color: '#1a0a00' }} className="antialiased">
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
