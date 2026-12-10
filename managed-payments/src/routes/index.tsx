import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { ButtonLink } from '#/components/Button'
import { ProductCard } from '#/components/ProductCard'

export const Route = createFileRoute('/')({
  validateSearch: (
    search: Record<string, unknown>,
  ): { category?: 'women' | 'men' } => ({
    category:
      search.category === 'women' || search.category === 'men'
        ? search.category
        : undefined,
  }),
  component: Home,
})

function Home() {
  const { category } = Route.useSearch()
  const products = useQuery(api.products.list)
  const shown = products?.filter((p) => !category || p.category === category)
  return (
    <>
      <section className="grid items-start md:grid-cols-2">
        <div className="flex flex-col justify-center gap-7 px-6 py-16 md:sticky md:top-0 md:h-[calc(100vh-92px)] md:min-h-[600px] md:px-20 md:py-12">
          <span className="text-xs font-medium tracking-[0.16em] text-accent">
            AUTUMN / WINTER 2026
          </span>
          <h1 className="font-display text-6xl leading-none font-medium md:text-7xl">
            Womenswear and menswear, made to last.
          </h1>
          <p className="max-w-md text-[17px] leading-relaxed text-muted">
            Natural fabrics, simple cuts, and free shipping on every order.
          </p>
          <div>
            <ButtonLink to="/" hash="shop">
              Shop the collection
            </ButtonLink>
          </div>
        </div>
        <img
          src="/images/hero.jpg"
          alt="Model in a tailored oatmeal coat"
          className="h-auto w-full"
        />
      </section>
      <section id="shop" className="flex flex-col gap-12 px-6 py-24 md:px-20">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-5xl font-medium">
            {category === 'women'
              ? 'Women'
              : category === 'men'
                ? 'Men'
                : 'New arrivals'}
          </h2>
        </div>
        {shown === undefined ? (
          <p className="text-muted">Loading…</p>
        ) : shown.length === 0 ? (
          <p className="text-muted">Nothing here yet.</p>
        ) : (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((p) => (
              <ProductCard key={p._id} {...p} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
