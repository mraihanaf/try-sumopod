import { Link } from '@tanstack/react-router'
import { formatIdr } from '#/lib/format'

export function ProductCard(props: {
  slug: string
  name: string
  price: number
  image: string
}) {
  return (
    <Link
      to="/products/$slug"
      params={{ slug: props.slug }}
      className="group flex flex-col gap-3.5"
    >
      <div className="aspect-[302/392] overflow-hidden bg-surface">
        <img
          src={props.image}
          alt={props.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </div>
      <span className="font-display text-2xl font-medium">{props.name}</span>
      <span className="text-sm text-muted">{formatIdr(props.price)}</span>
    </Link>
  )
}
