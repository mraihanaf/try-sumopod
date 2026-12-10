import { v } from 'convex/values'
import { getAuthUserId } from '@convex-dev/auth/server'
import { mutation, query } from './_generated/server'
import type { MutationCtx, QueryCtx } from './_generated/server'

async function requireUser(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx)
  if (userId === null) throw new Error('Not signed in')
  return userId
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx)
    if (userId === null) return []
    const rows = await ctx.db
      .query('cartItems')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .take(50)
    const items = []
    for (const row of rows) {
      const product = await ctx.db.get(row.productId)
      if (product) items.push({ ...row, product })
    }
    return items
  },
})

export const count = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx)
    if (userId === null) return 0
    const rows = await ctx.db
      .query('cartItems')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .take(50)
    return rows.reduce((sum, r) => sum + r.quantity, 0)
  },
})

export const add = mutation({
  args: {
    productId: v.id('products'),
    color: v.string(),
    size: v.string(),
    quantity: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx)
    const quantity = Math.min(Math.max(Math.floor(args.quantity ?? 1), 1), 10)
    const product = await ctx.db.get(args.productId)
    if (!product) throw new Error('Product not found')
    if (!product.sizes.includes(args.size)) throw new Error('Invalid size')
    if (!product.colors.some((c) => c.name === args.color)) {
      throw new Error('Invalid colour')
    }
    const existing = await ctx.db
      .query('cartItems')
      .withIndex('by_user_and_variant', (q) =>
        q
          .eq('userId', userId)
          .eq('productId', args.productId)
          .eq('color', args.color)
          .eq('size', args.size),
      )
      .unique()
    if (existing) {
      await ctx.db.patch('cartItems', existing._id, {
        quantity: Math.min(existing.quantity + quantity, 10),
      })
    } else {
      await ctx.db.insert('cartItems', {
        userId,
        productId: args.productId,
        color: args.color,
        size: args.size,
        quantity,
      })
    }
    return null
  },
})

export const setQuantity = mutation({
  args: { itemId: v.id('cartItems'), quantity: v.number() },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx)
    const item = await ctx.db.get(args.itemId)
    if (!item || item.userId !== userId) throw new Error('Not found')
    const quantity = Math.floor(args.quantity)
    if (quantity < 1) await ctx.db.delete(args.itemId)
    else
      await ctx.db.patch('cartItems', args.itemId, {
        quantity: Math.min(quantity, 10),
      })
    return null
  },
})

export const remove = mutation({
  args: { itemId: v.id('cartItems') },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx)
    const item = await ctx.db.get(args.itemId)
    if (!item || item.userId !== userId) throw new Error('Not found')
    await ctx.db.delete(args.itemId)
    return null
  },
})
