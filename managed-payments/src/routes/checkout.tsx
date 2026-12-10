import { createFileRoute, Navigate } from '@tanstack/react-router'
import { useAction, useConvexAuth, useQuery } from 'convex/react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { api } from '../../convex/_generated/api'
import { Button } from '#/components/Button'
import { Field } from '#/components/Field'
import { OrderSummary } from '#/components/OrderSummary'

export const Route = createFileRoute('/checkout')({ component: CheckoutPage })

function CheckoutPage() {
  const { isAuthenticated, isLoading } = useConvexAuth()
  const items = useQuery(api.cart.list)
  const checkout = useAction(api.payments.checkout)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()

  if (isLoading) return <p className="px-20 py-12 text-muted">Loading…</p>
  if (!isAuthenticated) return <Navigate to="/sign-in" />

  const subtotal = (items ?? []).reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0,
  )

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const text = (k: string) => String(form.get(k) ?? '').trim()
    setBusy(true)
    setError(undefined)
    try {
      const { paymentLinkUrl } = await checkout({
        shipping: {
          fullName: `${text('firstName')} ${text('lastName')}`.trim(),
          email: text('email'),
          street: text('street'),
          district: text('district'),
          city: text('city'),
        },
      })
      window.location.assign(paymentLinkUrl)
    } catch {
      setError('We could not start the payment. Please try again.')
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-10 px-6 pt-12 pb-24 md:px-20">
      <h1 className="font-display text-6xl font-medium">Checkout</h1>
      <form
        onSubmit={(e) => void onSubmit(e)}
        className="grid gap-20 lg:grid-cols-[1fr_420px]"
      >
        <div className="flex flex-col gap-7">
          <h2 className="font-display text-3xl font-medium">Contact</h2>
          <Field label="Email" name="email" type="email" required />
          <h2 className="font-display text-3xl font-medium">
            Shipping address
          </h2>
          <div className="flex gap-5">
            <Field label="First name" name="firstName" required />
            <Field label="Last name" name="lastName" required />
          </div>
          <Field label="Street" name="street" required />
          <div className="flex gap-5">
            <Field label="District" name="district" required />
            <Field label="City" name="city" required />
          </div>
          <h2 className="font-display text-3xl font-medium">Payment</h2>
          <p className="leading-relaxed text-muted">
            You will be sent to SumoPod's secure page to pay with QRIS. Then you
            return here.
          </p>
        </div>
        <OrderSummary subtotal={subtotal}>
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button
            type="submit"
            disabled={busy || !items?.length}
            className="w-full"
          >
            {busy ? 'Redirecting…' : 'Pay with SumoPod'}
          </Button>
        </OrderSummary>
      </form>
    </div>
  )
}
