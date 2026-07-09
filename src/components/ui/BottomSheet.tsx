import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import PhonePortal from './PhonePortal'

interface BottomSheetProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
}

/** Modal sheet that slides from the bottom, native-app style. */
export default function BottomSheet({
  open,
  onClose,
  title,
  children,
}: BottomSheetProps) {
  return (
    <PhonePortal>
      <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="absolute inset-0 z-40 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 z-50 max-h-[85%] overflow-y-auto rounded-t-3xl bg-white p-5 pb-8"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-neutral-200" />
            {title && (
              <h2 className="mb-4 font-display text-lg font-extrabold text-neutral-900">
                {title}
              </h2>
            )}
            {children}
          </motion.div>
        </>
      )}
      </AnimatePresence>
    </PhonePortal>
  )
}
