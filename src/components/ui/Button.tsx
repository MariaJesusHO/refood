import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { motion } from 'framer-motion'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary:
    'bg-brand-600 text-white shadow-sm shadow-brand-600/30 active:bg-brand-700 focus-visible:ring-brand-500',
  secondary:
    'bg-brand-100 text-brand-800 active:bg-brand-200 focus-visible:ring-brand-400',
  ghost:
    'bg-transparent text-brand-700 active:bg-brand-50 focus-visible:ring-brand-400',
  danger:
    'bg-red-600 text-white active:bg-red-700 focus-visible:ring-red-500',
  outline:
    'border border-neutral-300 bg-white text-neutral-800 active:bg-neutral-50 focus-visible:ring-neutral-400',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm gap-1.5',
  md: 'h-11 px-4 text-sm gap-2',
  lg: 'h-13 px-5 text-base gap-2',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  fullWidth?: boolean
  children: ReactNode
}

export default function Button({
  variant = 'primary',
  size = 'md',
  fullWidth,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={`inline-flex items-center justify-center rounded-2xl font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-40 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...(rest as object)}
    >
      {children}
    </motion.button>
  )
}
