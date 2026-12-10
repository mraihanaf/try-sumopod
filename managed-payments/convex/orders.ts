import { v } from 'convex/values'
import { getAuthUserId } from '@convex-dev/auth/server'
import { internalMutation, internalQuery, query } from './_generated/server'
import { shippingValidator } from './schema'

export const getByNumber = query({
  args: { orderNumber: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)
    if (userId === null) return null
    const order = await ctx.db
      .query('orders')
      .withIndex('by_order_number', (q) =>
        q.eq('orderNumber', args.orderNumber),
      )
      .unique()
    if (!order || order.userId !== userId) return null
    return order
  },
})

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx)
    if (userId === null) return []
    return await ctx.db
      .query('orders')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .order('desc')
      .take(20)
  },
})

export const createPending = internalMutation({
  args: { userId: v.id('users'), shipping: shippingValidator },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query('cartItems')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .take(50)
    if (rows.length === 0) throw new Error('Your bag is empty')
    const items = []
    let amount = 0
    for (const row of rows) {
      const product = await ctx.db.get(row.productId)
      if (!product) continue
      items.push({
        productId: product._id,
        name: product.name,
        image: product.image,
        unitPrice: product.price,
        color: row.color,
        size: row.size,
        quantity: row.quantity,
      })
      amount += product.price * row.quantity
    }
    if (items.length === 0) throw new Error('Your bag is empty')
    let orderNumber = ''
    for (let i = 0; i < 5; i++) {
      const candidate = `SV-${Math.floor(100000 + Math.random() * 900000)}`
      const clash = await ctx.db
        .query('orders')
        .withIndex('by_order_number', (q) => q.eq('orderNumber', candidate))
        .unique()
      if (!clash) {
        orderNumber = candidate
        break
      }
    }
    if (!orderNumber) throw new Error('Could not allocate an order number')
    await ctx.db.insert('orders', {
      userId: args.userId,
      orderNumber,
      items,
      amount,
      status: 'pending',
      shipping: args.shipping,
    })
    return { orderNumber, amount }
  },
})

export const attachPayment = internalMutation({
  args: {
    orderNumber: v.string(),
    paymentId: v.string(),
    paymentLinkUrl: v.string(),
    expiresAt: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const order = await ctx.db
      .query('orders')
      .withIndex('by_order_number', (q) =>
        q.eq('orderNumber', args.orderNumber),
      )
      .unique()
    if (!order) throw new Error('Order not found')
    await ctx.db.patch('orders', order._id, {
      paymentId: args.paymentId,
      paymentLinkUrl: args.paymentLinkUrl,
      expiresAt: args.expiresAt,
    })
    const rows = await ctx.db
      .query('cartItems')
      .withIndex('by_user', (q) => q.eq('userId', order.userId))
      .take(50)
    for (const row of rows) await ctx.db.delete(row._id)
    return null
  },
})

export const markFailed = internalMutation({
  args: { orderNumber: v.string() },
  handler: async (ctx, args) => {
    const order = await ctx.db
      .query('orders')
      .withIndex('by_order_number', (q) =>
        q.eq('orderNumber', args.orderNumber),
      )
      .unique()
    if (order && order.status === 'pending') {
      await ctx.db.patch('orders', order._id, { status: 'failed' })
    }
    return null
  },
})

export const getInternal = internalQuery({
  args: { orderNumber: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('orders')
      .withIndex('by_order_number', (q) =>
        q.eq('orderNumber', args.orderNumber),
      )
      .unique()
  },
})

export const applyPaymentEvent = internalMutation({
  args: {
    eventType: v.string(),
    orderNumber: v.string(),
    amount: v.number(),
    paymentId: v.string(),
    paidAt: v.optional(v.string()),
  },
  returns: v.union(v.literal('applied'), v.literal('ignored')),
  handler: async (ctx, args) => {
    const next: Partial<Record<string, 'paid' | 'failed' | 'expired'>> = {
      'payment.completed': 'paid',
      'payment.failed': 'failed',
      'payment.expired': 'expired',
    }
    const status = next[args.eventType]
    if (!status) return 'ignored'
    const order = await ctx.db
      .query('orders')
      .withIndex('by_order_number', (q) =>
        q.eq('orderNumber', args.orderNumber),
      )
      .unique()
    if (!order) return 'ignored'
    if (order.amount !== args.amount) return 'ignored'
    if (order.paymentId && order.paymentId !== args.paymentId) return 'ignored'
    if (order.status === 'paid') return 'ignored'
    await ctx.db.patch('orders', order._id, {
      status,
      ...(status === 'paid' ? { paidAt: args.paidAt } : {}),
    })
    return 'applied'
  },
})
