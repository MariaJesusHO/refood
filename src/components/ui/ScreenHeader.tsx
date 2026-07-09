import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'

interface ScreenHeaderProps {
  title: string
  back?: boolean
  action?: ReactNode
}

export default function ScreenHeader({ title, back, action }: ScreenHeaderProps) {
  const navigate = useNavigate()
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 bg-cream/95 px-4 backdrop-blur">
      {back && (
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Atrás"
          className="-ml-2 flex h-9 w-9 items-center justify-center rounded-full text-neutral-700 active:bg-neutral-200"
        >
          <ChevronLeft size={24} />
        </button>
      )}
      <h1 className="flex-1 truncate font-display text-lg font-extrabold text-neutral-900">
        {title}
      </h1>
      {action}
    </header>
  )
}
