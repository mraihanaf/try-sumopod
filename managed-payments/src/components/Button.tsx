import { Link } from '@tanstack/react-router'
import type { ComponentProps, ReactNode } from 'react'

type Variant = 'primary' | 'secondary'

const base =
  'inline-flex items-center justify-center px-8 py-4 text-sm font-medium tracking-wide transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
const variants: Record<Variant, string> = {
  primary: 'bg-ink text-paper hover:bg-black',
  secondary: 'border border-ink text-ink hover:bg-ink hover:text-paper',
}

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ComponentProps<'button'> & { variant?: Variant }) {
  return (
    <button
      {...props}
      className={`${base} ${variants[variant]} ${className}`}
    />
  )
}

export function ButtonLink({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; children: ReactNode }) {
  return (
    <Link {...props} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </Link>
  )
}
