import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from 'convex/react'
import { api } from '../../../convex/_generated/api'
import { ButtonLink } from '#/components/Button'
import { StatusBadge } from '#/components/StatusBadge'
import { formatIdr } from '#/lib/format'

export const Route = createFileRoute('/payment/$status')({
  validateSearch: (search: Record<string, unknown>): { order?: string } => ({
    order: typeof search.order === 'string' ? search.order : undefined,
  }),
  component: PaymentResult,
})

const copy = {
  paid: {
    title: 'Thank you for your order.',
    text: 'Your payment went through. We will start packing your order.',
  },
  pending: {
    title: 'Waiting for your payment.',
    text: 'We have not received the payment yet. Finish it on the SumoPod page, then check again.',
  },
  failed: {
    title: 'Payment did not go through.',
    text: 'You have not been charged. Try again from your bag.',
  },
  expired: {
    title: 'This payment link expired.',
    text: 'You have not been charged. Start a new order from your bag.',
  },
} as const

function PaymentResult() {
  const { order: orderNumber } = Route.useSearch()
  const order = useQuery(
    api.orders.getByNumber,
    orderNumber ? { orderNumber } : 'skip',
  )

  if (!orderNumber || order === null) {
    return <p className="px-6 py-24 text-center text-muted">Order not found.</p>
  }
  if (order === undefined) {
    return <p className="px-6 py-24 text-center text-muted">Loading…</p>
  }
  const text = copy[order.status]
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="flex w-full max-w-[560px] flex-col items-center gap-6">
        <StatusBadge status={order.status} />
        <h1 className="text-center font-display text-6xl leading-none font-medium">
          {text.title}
        </h1>
        <p className="text-center leading-relaxed text-muted">{text.text}</p>
        <div className="flex w-full flex-col gap-3 bg-surface p-6 text-sm">
          <Row label="Order" value={order.orderNumber} />
          <Row label="Total" value={formatIdr(order.amount)} />
          <Row label="Status" value={order.status} />
        </div>
        <div className="flex gap-3">
          {order.status === 'pending' && order.paymentLinkUrl ? (
            <a
              href={order.paymentLinkUrl}
              className="inline-flex bg-ink px-8 py-4 text-sm font-medium text-paper"
            >
              Open payment page
            </a>
          ) : order.status === 'paid' ? (
            <ButtonLink to="/">Continue shopping</ButtonLink>
          ) : (
            <ButtonLink to="/cart">Back to bag</ButtonLink>
          )}
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted">{label}</span>
      <span className="font-medium capitalize">{value}</span>
    </div>
  )
}
