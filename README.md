# Yến Sào Mười Thiết Đào Đào

<p align="center">
  <img src="public/logo_transparent.png" alt="Birdnest Logo" width="80" />
</p>

[![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black?logo=next.js&style=flat-square)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&style=flat-square)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7.3-3178C6?logo=typescript&style=flat-square)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.2.0-38B2AC?logo=tailwind-css&style=flat-square)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&style=flat-square)](https://supabase.io/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-base--nova-000000?logo=radix-ui&style=flat-square)](https://ui.shadcn.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deployed-000000?logo=vercel&style=flat-square)](https://vercel.com/)

A Vietnamese premium edible bird's nest (yến sào) e-commerce website.

| | |
|---|---|
| **Language** | Vietnamese (`lang="vi"`) |
| **Canonical** | `https://yensaomuoithietdaodao.com/` |
| **Bootstrapped** | [v0.app](https://v0.app/chat/projects/prj_xvHJpmFg0hL1SI6u3N1eoNW21pAl) |

---

## Tech Stack

![Stack](https://img.shields.io/badge/Architecture-Next.js_App_Router-blue?style=for-the-badge)
![SSR](https://img.shields.io/badge/Rendering-SSR/RSC-green?style=for-the-badge)
![Styling](https://img.shields.io/badge/Styling-Tailwind_v4-orange?style=for-the-badge)
![DB](https://img.shields.io/badge/Database-Supabase_PG-teal?style=for-the-badge)
![Auth](https://img.shields.io/badge/Auth-HMAC_Cookies-red?style=for-the-badge)

---

## Project Structure

```
app/
├── (main)/                    # Public route group
│   ├── page.tsx               # Home (Hero, Featured, Categories, CTA)
│   ├── product/page.tsx       # Shop listing with filters & sort
│   ├── product/[slug]/        # Product detail (gallery, add-to-cart)
│   ├── about/page.tsx         # Brand story & certifications
│   ├── contact/page.tsx       # Contact form & map
│   ├── cart/page.tsx          # Cart + checkout modal (simulated)
│   └── layout.tsx             # Header + Footer + FloatingContacts + Toast
├── admin/
│   ├── page.tsx               # Login form
│   └── dashboard/             # Protected CRUD product management
├── api/
│   ├── products/route.ts      # Public: list products
│   └── admin/                 # Protected: auth, CRUD, image upload
├── layout.tsx                 # Root: metadata, fonts, SpeedInsights
├── globals.css                # Tailwind theme + brand tokens + animations
└── context.tsx                # Cart, filters, toast, search (React Context)

components/
├── Header.tsx                 # Sticky nav: hotline, logo, search, cart badge
├── Footer.tsx                 # Dark 4-column footer
├── HomePage.tsx               # Animated homepage sections
├── ShopPage.tsx               # Filter sidebar + product grid
├── ProductCard.tsx            # Reusable product card
├── ProductDetailPage.tsx      # Image gallery, zoom, specs
├── CartPage.tsx               # Cart items + checkout form
├── FloatingContacts.tsx       # Fixed Zalo / Messenger / Phone buttons
├── DualRangeSlider.tsx        # Price range filter
└── admin/ImageUploader.tsx    # Admin image upload component

lib/
├── auth.ts                    # HMAC-SHA256 cookie session
├── db.ts                      # Supabase client (anon + service role)
├── products.ts                # Fetch helpers, formatPrice, slugify
└── types.ts                   # Product & CartItem interfaces
```

---

## Brand Design Tokens

| Token | Hex | Usage |
|---|---|---|
| Background | `#fdf8f3` | Cream page background |
| Primary | `#c8922a` | Gold — brand color, CTAs |
| Accent | `#8b1a1a` | Burgundy — headers, buttons, hotline bar |
| Card | `#ffffff` | White cards |
| Border | `#e8d5b0` | Light gold borders |
| Foreground | `#1a0a00` | Dark brown text |

---

## Key Features

- **Home** — Hero banner with value propositions, featured products, category showcases
- **Shop** — Category filters (Premium/Luxury/Standard), dual-range price slider (0–5,000,000 VND), sort by price/rating
- **Product Detail** — Image gallery with swipe, keyboard nav, zoom modal, quantity selector, related products
- **Cart** — Add/remove/quantity adjustment, free shipping above ₫5M, checkout modal (name, phone, address, payment — client-side simulated)
- **Admin Dashboard** — Protected CRUD for products, image upload/delete, HMAC-signed cookie auth

---

## API Endpoints

| Endpoint | Method | Auth | Description |
|---|---|---|---|
| `/api/products` | GET | Public | List all products |
| `/api/admin/login` | POST | Public | Authenticate & create session |
| `/api/admin/logout` | POST | Admin | Clear session cookie |
| `/api/admin/check` | GET | Public | Check auth status |
| `/api/admin/products` | GET/POST | Admin | List / create product |
| `/api/admin/products/[id]` | GET/PUT/DELETE | Admin | CRUD single product |
| `/api/admin/upload` | POST | Admin | Upload image |
| `/api/admin/upload/delete` | POST | Admin | Delete image |

---

## Auth & Security

![Security](https://img.shields.io/badge/Session-HMAC--SHA256_Signed_Cookies-8A2BE2?style=flat-square)
![Cookie](https://img.shields.io/badge/Cookie-httpOnly_+_secure_+_SameSite=strict-success?style=flat-square)

- **Sessions**: HMAC-SHA256 signed cookies (`admin_session`), verified in middleware
- **API protection**: Admin endpoints check active session server-side
- **Safe builds**: Supabase clients return `null` gracefully when env vars are missing
- **No raw SQL**: All DB queries through Supabase client

---

## Environment Variables

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SESSION_SECRET=
ADMIN_USER=
ADMIN_PASS=

# Contact form email. Messages are delivered to CONTACT_TO (default: yensaomuoithiet.daodao@gmail.com).
# SMTP_USER is the *sending* account: any Gmail you control (e.g. one created just for the website),
# not necessarily the shop's. SMTP_PASS is that account's Gmail *App Password* (not its normal password):
# Google Account → Security → 2-Step Verification (must be on) → App passwords.
SMTP_USER=
SMTP_PASS=
# Optional: CONTACT_TO, CONTACT_FROM (sender address if SMTP_USER is not an email, e.g. Resend), SMTP_HOST, SMTP_PORT
```

## Install and Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run start
```

---

## Notable Details

| | |
|---|---|
| **SSR safety** | `dynamic = 'force-dynamic'`, env-safe Supabase clients |
| **Cart persistence** | `localStorage` key `yen-sao-cart` |
| **Images** | `images.unoptimized: true` in next.config |
| **Routing** | `trailingSlash: true` enabled |
| **Contact** | Phone, Zalo, Facebook Messenger |
| **Checkout** | Simulated (no real payment gateway) |
