import { createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { ButtonLink } from '#/components/Button'
import { OrderSummary } from '#/components/OrderSummary'
import { formatIdr } from '#/lib/format'

export const Route = createFileRoute('/cart')({ component: CartPage })

function CartPage() {
  const items = useQuery(api.cart.list)
  const setQuantity = useMutation(api.cart.setQuantity)
  const remove = useMutation(api.cart.remove)
  const subtotal = (items ?? []).reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0,
  )
  return (
    <div className="flex flex-col gap-10 px-6 pt-12 pb-24 md:px-20">
      <h1 className="font-display text-6xl font-medium">Your bag</h1>
      {items === undefined ? (
        <p className="text-muted">Loading…</p>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-start gap-6">
          <p className="text-muted">Your bag is empty.</p>
          <ButtonLink to="/">Continue shopping</ButtonLink>
        </div>
      ) : (
        <div className="grid gap-20 lg:grid-cols-[1fr_420px]">
          <div className="flex flex-col">
            {items.map((i) => (
              <div key={i._id} className="flex gap-6 border-b border-line py-6">
                <img
                  src={i.product.image}
                  alt={i.product.name}
                  className="h-[150px] w-[120px] bg-surface object-cover"
                />
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex justify-between">
                    <span className="font-display text-[26px] font-medium">
                      {i.product.name}
                    </span>
                    <span className="text-[15px]">
                      {formatIdr(i.product.price * i.quantity)}
                    </span>
                  </div>
                  <span className="text-sm text-muted">
                    {i.color} / {i.size}
                  </span>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <button
                        aria-label="Decrease quantity"
                        className="h-8 w-8 cursor-pointer border border-line"
                        onClick={() =>
                          void setQuantity({
                            itemId: i._id,
                            quantity: i.quantity - 1,
                          })
                        }
                      >
                        −
                      </button>
                      <span>Qty {i.quantity}</span>
                      <button
                        aria-label="Increase quantity"
                        className="h-8 w-8 cursor-pointer border border-line"
                        onClick={() =>
                          void setQuantity({
                            itemId: i._id,
                            quantity: i.quantity + 1,
                          })
                        }
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="cursor-pointer text-muted underline"
                      onClick={() => void remove({ itemId: i._id })}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <OrderSummary subtotal={subtotal}>
            <ButtonLink to="/checkout" className="w-full">
              Go to checkout
            </ButtonLink>
          </OrderSummary>
        </div>
      )}
    </div>
  )
}
