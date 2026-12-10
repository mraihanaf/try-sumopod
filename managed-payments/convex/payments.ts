import { getAuthUserId } from '@convex-dev/auth/server'
import { action, env } from './_generated/server'
import { internal } from './_generated/api'
import { v } from 'convex/values'
import { shippingValidator } from './schema'

type SumopodPayment = {
  payment_id: string
  payment_link_url: string
  expires_at?: string
}

export const checkout = action({
  args: { shipping: shippingValidator },
  returns: v.object({ paymentLinkUrl: v.string(), orderNumber: v.string() }),
  handler: async (
    ctx,
    args,
  ): Promise<{ paymentLinkUrl: string; orderNumber: string }> => {
    const userId = await getAuthUserId(ctx)
    if (userId === null) throw new Error('Not signed in')
    const apiKey = env.SUMOPOD_API_KEY
    const siteUrl = env.SITE_URL
    if (!apiKey || !siteUrl) throw new Error('Payments are not configured')
    const apiUrl = env.SUMOPOD_API_URL ?? 'https://api-pay-sandbox.sumopod.com'

    const created: { orderNumber: string; amount: number } =
      await ctx.runMutation(internal.orders.createPending, {
        userId,
        shipping: args.shipping,
      })
    const { orderNumber, amount } = created
    const query = `?order=${encodeURIComponent(orderNumber)}`
    const returnUrls = siteUrl.startsWith('https://')
      ? {
          success_return_url: `${siteUrl}/payment/success${query}`,
          cancel_return_url: `${siteUrl}/payment/failed${query}`,
        }
      : {}
    try {
      const res = await fetch(`${apiUrl}/api/v1/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Api-Key': apiKey },
        body: JSON.stringify({
          order_id: orderNumber,
          amount,
          currency: 'IDR',
          expires_in_hours: 24,
          ...returnUrls,
          payment_method_type_code: 'QRIS_INSTANT',
        }),
      })
      if (!res.ok) {
        const detail = (await res.text()).slice(0, 500)
        throw new Error(`SumoPod responded ${res.status}: ${detail}`)
      }
      const body = (await res.json()) as Partial<SumopodPayment>
      if (
        typeof body.payment_id !== 'string' ||
        typeof body.payment_link_url !== 'string'
      ) {
        throw new Error('Unexpected SumoPod response')
      }
      await ctx.runMutation(internal.orders.attachPayment, {
        orderNumber,
        paymentId: body.payment_id,
        paymentLinkUrl: body.payment_link_url,
        expiresAt:
          typeof body.expires_at === 'string' ? body.expires_at : undefined,
      })
      return { paymentLinkUrl: body.payment_link_url, orderNumber }
    } catch (error) {
      await ctx.runMutation(internal.orders.markFailed, { orderNumber })
      throw error
    }
  },
})
