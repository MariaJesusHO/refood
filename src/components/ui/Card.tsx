import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  padded?: boolean
}

export default function Card({
  children,
  padded = true,
  className = '',
  ...rest
}: CardProps) {
  return (
    <div
      className={`rounded-3xl bg-white shadow-sm ring-1 ring-neutral-900/5 ${padded ? 'p-4' : 'overflow-hidden'} ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
