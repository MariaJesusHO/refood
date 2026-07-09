import type { ReactNode } from 'react'

type Variant =
  | 'brand'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral'
  | 'verified'

const variants: Record<Variant, string> = {
  brand: 'bg-brand-100 text-brand-800',
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-amber-100 text-amber-800',
  danger: 'bg-red-100 text-red-700',
  neutral: 'bg-neutral-100 text-neutral-600',
  verified: 'bg-sky-100 text-sky-800',
}

interface BadgeProps {
  variant?: Variant
  icon?: ReactNode
  children: ReactNode
  className?: string
}

export default function Badge({
  variant = 'brand',
  icon,
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${variants[variant]} ${className}`}
    >
      {icon}
      {children}
    </span>
  )
}
