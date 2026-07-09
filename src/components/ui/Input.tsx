import type { InputHTMLAttributes, ReactNode } from 'react'
import { useId } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: ReactNode
}

export default function Input({
  label,
  error,
  icon,
  className = '',
  ...rest
}: InputProps) {
  const id = useId()
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-semibold text-neutral-700">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400">
            {icon}
          </span>
        )}
        <input
          id={id}
          className={`h-12 w-full rounded-2xl border bg-white px-4 text-[15px] text-neutral-900 placeholder:text-neutral-400 outline-none transition-shadow focus:ring-2 ${
            error
              ? 'border-red-400 focus:ring-red-200'
              : 'border-neutral-200 focus:border-brand-500 focus:ring-brand-200'
          } ${icon ? 'pl-10' : ''}`}
          {...rest}
        />
      </div>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  )
}
