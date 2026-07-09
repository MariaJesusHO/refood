import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

interface ChipProps {
  selected: boolean
  onToggle: () => void
  children: ReactNode
}

/** Chip seleccionable para preferencias y filtros. */
export default function Chip({ selected, onToggle, children }: ChipProps) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${
        selected
          ? 'border-brand-600 bg-brand-600 text-white'
          : 'border-neutral-200 bg-white text-neutral-600'
      }`}
    >
      {selected && <Check size={14} />}
      {children}
    </motion.button>
  )
}
