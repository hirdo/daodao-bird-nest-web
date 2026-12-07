'use client'

import type { Product } from '@/app/context'
import { useAppContext } from '@/app/context'
import { formatPrice, getSlug } from '@/lib/products'
import { ShoppingCart, Star } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useAppContext()
  const slug = getSlug(product.name)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation()
    addToCart(product)
  }

  return (
    <div
      className="h-full flex flex-col rounded-xl overflow-hidden transition-shadow duration-300 hover:shadow-xl border"
      style={{ backgroundColor: '#ffffff', borderColor: '#e8d5b0' }}
    >
      {/* Hình ảnh */}
      <Link
        href={`/product/${slug}`}
        className="relative w-full aspect-square overflow-hidden group cursor-pointer block"
        style={{ backgroundColor: '#fdf3e3' }}
      >
        <Image
          src={product.images?.[0] || product.image}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div
          className="absolute top-2 left-2 sm:top-3 sm:left-3 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-bold text-white"
          style={{ backgroundColor: '#c8922a' }}
        >
          {product.category}
        </div>
      </Link>

      {/* Nội dung */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <Link
          href={`/product/${slug}`}
          className="w-full text-left font-sans font-bold text-sm sm:text-base mb-1.5 sm:mb-2 leading-snug line-clamp-2 min-h-[2.75em] hover:underline"
          style={{ color: '#1a0a00' }}
        >
          {product.name}
        </Link>

        {/* Đánh giá */}
        <div className="flex items-center gap-1 mb-2 sm:mb-3">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className="w-3.5 h-3.5"
                style={{
                  fill: i < Math.floor(product.rating) ? '#c8922a' : 'transparent',
                  color: i < Math.floor(product.rating) ? '#c8922a' : '#d1c0a8',
                }}
              />
            ))}
          </div>
          <span className="font-sans text-xs ml-1" style={{ color: '#8a6a40' }}>
            ({product.reviews})
          </span>
        </div>

        {/* Giá */}
        <p className="font-sans font-bold text-base sm:text-lg leading-snug mb-3 sm:mb-4 break-words" style={{ color: '#c8922a' }}>
          {formatPrice(product.price)}
        </p>

        {/* Nút thêm giỏ */}
        <button
          onClick={handleAddToCart}
          className="mt-auto w-full flex items-center justify-center gap-1.5 sm:gap-2 py-2 sm:py-2.5 rounded-lg font-sans font-semibold text-xs sm:text-sm text-white transition-all hover:opacity-90"
          style={{ backgroundColor: '#8b1a1a' }}
        >
          <ShoppingCart className="w-4 h-4" />
          Thêm Vào Giỏ
        </button>
      </div>
    </div>
  )
}
