import { httpRouter } from 'convex/server'
import { httpAction, env } from './_generated/server'
import { internal } from './_generated/api'
import { auth } from './auth'
import { verifySvixSignature, verifyWebhookToken } from './lib/sumopod'

const http = httpRouter()
auth.addHttpRoutes(http)

http.route({
  path: '/sumopod/webhook',
  method: 'POST',
  handler: httpAction(async (ctx, req) => {
    const token = env.SUMOPOD_WEBHOOK_TOKEN
    const secret = env.SUMOPOD_WEBHOOK_SECRET
    if (!token && !secret)
      return new Response('Webhook not configured', { status: 500 })

    const body = await req.text()
    if (
      token &&
      !verifyWebhookToken(token, req.headers.get('x-webhook-token'))
    ) {
      return new Response('Invalid webhook token', { status: 401 })
    }
    if (
      secret &&
      !(await verifySvixSignature({
        secret,
        id: req.headers.get('svix-id'),
        timestamp: req.headers.get('svix-timestamp'),
        signature: req.headers.get('svix-signature'),
        body,
        now: Date.now(),
      }))
    ) {
      return new Response('Invalid signature', { status: 401 })
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(body)
    } catch {
      return new Response('Invalid JSON', { status: 400 })
    }
    if (typeof parsed !== 'object' || parsed === null) {
      return new Response('Invalid payload', { status: 400 })
    }
    const event = parsed as { event_type?: unknown; data?: unknown }
    if (typeof event.event_type !== 'string') {
      return new Response('Invalid payload', { status: 400 })
    }
    if (event.event_type === 'payment.test')
      return new Response('ok', { status: 200 })
    const data = event.data as Record<string, unknown> | undefined
    if (
      !data ||
      typeof data.order_id !== 'string' ||
      typeof data.amount !== 'number' ||
      typeof data.payment_id !== 'string'
    ) {
      return new Response('Invalid payload', { status: 400 })
    }
    await ctx.runMutation(internal.orders.applyPaymentEvent, {
      eventType: event.event_type,
      orderNumber: data.order_id,
      amount: data.amount,
      paymentId: data.payment_id,
      paidAt: typeof data.paid_at === 'string' ? data.paid_at : undefined,
    })
    return new Response('ok', { status: 200 })
  }),
})

export default http
