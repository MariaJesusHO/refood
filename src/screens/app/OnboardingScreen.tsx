import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Button from '../../components/ui/Button'
import { useSession } from '../../store/session'

const slides = [
  {
    emoji: '🛍️',
    title: 'Rescata bolsas sorpresa',
    text: 'Restaurantes, panaderías y hoteles cerca de ti venden su comida del día que no alcanzaron a vender, hasta 70 % más barata.',
  },
  {
    emoji: '📲',
    title: 'Reserva y recoge con tu QR',
    text: 'Reserva en segundos, paga con Yape, Plin, tarjeta o al recoger. Muestra tu código QR en el local dentro de la ventana de recojo.',
  },
  {
    emoji: '🌱',
    title: 'Mira tu impacto',
    text: 'Cada bolsa evita que comida en buen estado termine en la basura. Ahorra dinero y mide los kilos de comida y CO₂ que salvas.',
  },
]

export default function OnboardingScreen() {
  const user = useSession((s) => s.user)
  const completeOnboarding = useSession((s) => s.completeOnboarding)
  const navigate = useNavigate()
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)

  if (!user) return <Navigate to="/auth" replace />
  // Nota: no redirigimos cuando onboarded=true; completeOnboarding() se llama
  // justo antes de navegar a /preferencias y un guard aquí ganaría la carrera.

  const last = index === slides.length - 1

  const go = (next: number) => {
    setDirection(next > index ? 1 : -1)
    setIndex(Math.max(0, Math.min(slides.length - 1, next)))
  }

  const finish = (skipped = false) => {
    completeOnboarding()
    // Tras el onboarding, configuración breve de preferencias (omitible)
    navigate(skipped ? '/' : '/preferencias?setup=1', { replace: true })
  }

  const slide = slides[index]

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-brand-50 to-cream">
      {/* Skip */}
      <div className="flex justify-end p-4">
        <button
          type="button"
          onClick={() => finish(true)}
          className="rounded-full px-3 py-1.5 text-sm font-semibold text-neutral-400 active:bg-neutral-100"
        >
          Omitir
        </button>
      </div>

      {/* Slide (swipeable) */}
      <div className="relative flex-1 overflow-hidden">
        <AnimatePresence custom={direction} mode="popLayout">
          <motion.div
            key={index}
            custom={direction}
            initial={{ x: direction * 320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction * -320, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={(_, info) => {
              if (info.offset.x < -70 && !last) go(index + 1)
              else if (info.offset.x > 70 && index > 0) go(index - 1)
            }}
            className="flex h-full cursor-grab flex-col items-center justify-center gap-6 px-10 text-center active:cursor-grabbing"
          >
            <div
              role="img"
              aria-label={slide.title}
              className="flex h-36 w-36 items-center justify-center rounded-full bg-white text-7xl shadow-lg shadow-brand-600/10"
            >
              {slide.emoji}
            </div>
            <h1 className="font-display text-2xl font-extrabold text-brand-800">
              {slide.title}
            </h1>
            <p className="max-w-xs text-[15px] leading-relaxed text-neutral-600">
              {slide.text}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dots + CTA */}
      <div className="space-y-5 p-6 pb-10">
        <div className="flex justify-center gap-2">
          {slides.map((s, i) => (
            <button
              key={s.title}
              type="button"
              aria-label={`Ir a paso ${i + 1}`}
              onClick={() => go(i)}
              className={`h-2 rounded-full transition-all ${
                i === index ? 'w-6 bg-brand-600' : 'w-2 bg-brand-200'
              }`}
            />
          ))}
        </div>
        <Button fullWidth size="lg" onClick={() => (last ? finish() : go(index + 1))}>
          {last ? 'Empezar a rescatar' : 'Continuar'}
        </Button>
      </div>
    </div>
  )
}
