import type { Metadata, Viewport } from 'next'
import { Be_Vietnam_Pro, Playfair_Display } from 'next/font/google'
import { SpeedInsights } from "@vercel/speed-insights/next"
import './globals.css'

// Self-hosted by next/font (no render-blocking request to Google at runtime).
// Both families ship a full Vietnamese subset, so stacked diacritics render correctly.
const bodyFont = Be_Vietnam_Pro({
  variable: '--font-be-vietnam',
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

// Serif display face for storefront page/section titles (see `.storefront` in globals.css)
const headingFont = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin', 'vietnamese'],
  weight: ['600', '700'],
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
    <html lang="vi" className={`${bodyFont.variable} ${headingFont.variable}`} style={{ backgroundColor: '#fdf8f3' }}>
      <meta name="google-site-verification" content="58yA90eR6HwpV9UzMPiKFK5bLNZjC_wbel6ZEf7WfTI" />
      <body style={{ backgroundColor: '#fdf8f3', color: '#1a0a00' }} className="antialiased">
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
