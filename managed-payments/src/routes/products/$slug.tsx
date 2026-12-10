import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useConvexAuth, useMutation, useQuery } from 'convex/react'
import { useState } from 'react'
import { api } from '../../../convex/_generated/api'
import { Button } from '#/components/Button'
import { formatIdr } from '#/lib/format'

export const Route = createFileRoute('/products/$slug')({
  component: ProductPage,
})

function ProductPage() {
  const { slug } = Route.useParams()
  const product = useQuery(api.products.getBySlug, { slug })
  const { isAuthenticated } = useConvexAuth()
  const add = useMutation(api.cart.add)
  const navigate = useNavigate()
  const [color, setColor] = useState<string>()
  const [size, setSize] = useState<string>()
  const [busy, setBusy] = useState(false)

  if (product === undefined)
    return <p className="px-20 py-12 text-muted">Loading…</p>
  if (product === null) return <p className="px-20 py-12">Product not found.</p>

  const activeColor = color ?? product.colors.at(0)?.name ?? ''
  const activeSize =
    size ?? product.sizes[Math.min(2, product.sizes.length - 1)]

  async function addToBag() {
    if (!product) return
    if (!isAuthenticated) {
      await navigate({ to: '/sign-in' })
      return
    }
    setBusy(true)
    try {
      await add({
        productId: product._id,
        color: activeColor,
        size: activeSize,
      })
      await navigate({ to: '/cart' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-12 px-6 pt-6 pb-24 md:grid-cols-[700px_1fr] md:gap-20 md:px-20">
      <img
        src={product.image}
        alt={product.name}
        className="aspect-[700/880] w-full bg-surface object-cover"
      />
      <div className="flex flex-col gap-7 md:pt-12">
        <span className="text-[13px] text-muted capitalize">
          {product.category}
        </span>
        <h1 className="font-display text-6xl leading-none font-medium">
          {product.name}
        </h1>
        <span className="text-xl">{formatIdr(product.price)}</span>
        <p className="leading-relaxed text-muted">{product.description}</p>
        <div className="flex flex-col gap-3">
          <span className="text-[13px] font-medium">Colour: {activeColor}</span>
          <div className="flex gap-3">
            {product.colors.map((c) => (
              <button
                key={c.name}
                aria-label={c.name}
                onClick={() => setColor(c.name)}
                className={`h-8 w-8 cursor-pointer rounded-full border ${activeColor === c.name ? 'ring-2 ring-ink ring-offset-2 ring-offset-paper' : 'border-line'}`}
                style={{ background: c.hex }}
              />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-[13px] font-medium">Size: {activeSize}</span>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button
                key={s}
                onClick={() => setSize(s)}
                className={`flex h-14 min-w-14 cursor-pointer items-center justify-center border px-3 text-sm ${activeSize === s ? 'border-ink bg-ink text-paper' : 'border-line hover:border-ink'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <Button onClick={() => void addToBag()} disabled={busy}>
          Add to bag
        </Button>
        <span className="text-[13px] text-muted">
          Secure checkout with SumoPod managed payment.
        </span>
        <div className="flex flex-col gap-2 border-t border-line py-4.5">
          <span className="text-sm font-medium">Details</span>
          <span className="text-sm text-muted">{product.details}</span>
        </div>
        <div className="flex flex-col gap-2 border-t border-line py-4.5">
          <span className="text-sm font-medium">Shipping and returns</span>
          <span className="text-sm text-muted">
            Free shipping on every order. Returns within 14 days.
          </span>
        </div>
      </div>
    </div>
  )
}
