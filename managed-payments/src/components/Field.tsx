import type { ComponentProps } from 'react'

export function Field({
  label,
  ...props
}: ComponentProps<'input'> & { label: string }) {
  return (
    <label className="flex w-full flex-col gap-2">
      <span className="text-xs font-medium tracking-wide text-muted">
        {label}
      </span>
      <input
        {...props}
        className="w-full border border-line bg-field px-4 py-4 text-[15px] text-ink outline-none focus:border-ink"
      />
    </label>
  )
}
