export interface Product {
  id: string
  name: string
  image: string
  images?: string[]
  description: string
  price: number | string
  category: string
  rating: number
  reviews: number
  specs?: string[]
}

export interface CartItem {
  id: string
  product: Product
  quantity: number
}
