import type { ReactNode } from 'react'
import { formatIdr } from '#/lib/format'

export function OrderSummary(props: { subtotal: number; children: ReactNode }) {
  return (
    <aside className="flex h-fit flex-col gap-4.5 bg-surface p-8">
      <h2 className="font-display text-3xl font-medium">Order summary</h2>
      <div className="flex justify-between text-[15px]">
        <span className="text-muted">Subtotal</span>
        <span>{formatIdr(props.subtotal)}</span>
      </div>
      <div className="flex justify-between text-[15px]">
        <span className="text-muted">Shipping</span>
        <span>Free</span>
      </div>
      <div className="flex justify-between border-t border-line pt-4.5 font-semibold">
        <span>Total</span>
        <span>{formatIdr(props.subtotal)}</span>
      </div>
      {props.children}
    </aside>
  )
}
