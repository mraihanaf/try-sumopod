import { defineSchema, defineTable } from 'convex/server'
import { authTables } from '@convex-dev/auth/server'
import { v } from 'convex/values'

export const orderStatus = v.union(
  v.literal('pending'),
  v.literal('paid'),
  v.literal('failed'),
  v.literal('expired'),
)

export const orderItem = v.object({
  productId: v.id('products'),
  name: v.string(),
  image: v.string(),
  unitPrice: v.number(),
  color: v.string(),
  size: v.string(),
  quantity: v.number(),
})

export const shippingValidator = v.object({
  fullName: v.string(),
  email: v.string(),
  street: v.string(),
  district: v.string(),
  city: v.string(),
})

export default defineSchema({
  ...authTables,
  products: defineTable({
    slug: v.string(),
    name: v.string(),
    category: v.union(v.literal('women'), v.literal('men')),
    price: v.number(),
    description: v.string(),
    details: v.string(),
    colors: v.array(v.object({ name: v.string(), hex: v.string() })),
    sizes: v.array(v.string()),
    image: v.string(),
  })
    .index('by_slug', ['slug'])
    .index('by_category', ['category']),
  cartItems: defineTable({
    userId: v.id('users'),
    productId: v.id('products'),
    color: v.string(),
    size: v.string(),
    quantity: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_user_and_variant', ['userId', 'productId', 'color', 'size']),
  orders: defineTable({
    userId: v.id('users'),
    orderNumber: v.string(),
    items: v.array(orderItem),
    amount: v.number(),
    status: orderStatus,
    paymentId: v.optional(v.string()),
    paymentLinkUrl: v.optional(v.string()),
    expiresAt: v.optional(v.string()),
    paidAt: v.optional(v.string()),
    shipping: v.optional(shippingValidator),
  })
    .index('by_user', ['userId'])
    .index('by_order_number', ['orderNumber']),
})
