import type { Product } from '@/app/context'
import { getSupabase } from './db'

export const categories = ['Premium', 'Luxury', 'Standard']

/** A price is a VND amount, or free text such as "Liên hệ". */
export type Price = number | string

// Plain digits ("2000000") or thousand-grouped digits ("2.000.000", "2,000,000", "2 000 000").
const NUMERIC_PRICE = /^(\d+|\d{1,3}([.,\s]\d{3})+)$/

/**
 * Normalizes a price coming from the admin form or the database.
 * Numeric-looking input becomes a number (so sorting, filtering and cart totals
 * keep working); anything else is kept as trimmed text. Empty input → null.
 */
export function parsePrice(raw: unknown): Price | null {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null
  if (typeof raw !== 'string') return null
  const text = raw.trim()
  if (!text) return null
  if (NUMERIC_PRICE.test(text)) return Number(text.replace(/[.,\s]/g, ''))
  return text
}

/** The numeric VND value of a price, or null when the price is text. */
export function getNumericPrice(price: Price): number | null {
  return typeof price === 'number' ? price : null
}

export function formatPrice(price: Price): string {
  if (typeof price === 'string') return price
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
  }).format(price)
}

const cleanName = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')

export function getSlug(name: string): string {
  return cleanName(name)
}

// Returns null during build if env vars are missing — safe for SSG/ISR
export async function getAllProducts(): Promise<Product[]> {
  const client = getSupabase()
  if (!client) return []
  const { data, error } = await client
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('getAllProducts error:', error)
    return []
  }

  return (data ?? []).map((row) => rowToProduct(row))
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const client = getSupabase()
  if (!client) return null
  const { data, error } = await client.from('products').select('*')
  if (error || !data) {
    console.error('getProductBySlug error:', error)
    return null
  }
  const found = data.find((p: { name: string }) => getSlug(p.name) === slug)
  if (!found) return null
  return rowToProduct(found)
}

export async function getProductSlugs(): Promise<string[]> {
  const client = getSupabase()
  if (!client) return []
  const { data, error } = await client.from('products').select('name')
  if (error || !data) return []
  return data.map((p: { name: string }) => getSlug(p.name))
}

function rowToProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id ?? ''),
    name: String(row.name ?? ''),
    image: String(row.image ?? ''),
    description: String(row.description ?? ''),
    price: parsePrice(row.price) ?? 0,
    category: String(row.category ?? ''),
    rating: Number(row.rating ?? 0),
    reviews: Number(row.reviews ?? 0),
    images: Array.isArray(row.images) ? row.images.map(String) : [],
    specs: Array.isArray(row.specs) ? row.specs.map(String) : [],
  }
}

const MAX_PRICE_TEXT = 100

/**
 * Server-side check of an incoming price. Returns the normalized value,
 * or an error message (Vietnamese, shown in the admin form).
 */
export function validatePriceInput(raw: unknown): { price: Price } | { error: string } {
  const price = parsePrice(raw)
  if (price === null) return { error: 'Giá không được để trống' }
  if (typeof price === 'string' && price.length > MAX_PRICE_TEXT) {
    return { error: `Giá dạng chữ tối đa ${MAX_PRICE_TEXT} ký tự` }
  }
  return { price }
}

/** Explains the error Postgres returns when text is saved into a numeric price column. */
export function priceDbErrorMessage(message: string): string {
  return /invalid input syntax for type (numeric|integer|bigint|real|double)/i.test(message)
    ? 'Cột "price" trong Supabase vẫn là kiểu số. Hãy chạy: ALTER TABLE products ALTER COLUMN price TYPE text USING price::text;'
    : message
}
