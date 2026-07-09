import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, MapPin, Search, SlidersHorizontal } from 'lucide-react'
import { restaurants, restaurantTypeLabels } from '../../data/restaurants'
import { bags, categoryLabels } from '../../data/bags'
import type { BagCategory, RestaurantType } from '../../data/types'
import { haversineKm } from '../../lib/geo'
import { pickupStatus } from '../../lib/pickup'
import { matchBag } from '../../lib/preferences'
import { useUserLocation } from '../../lib/useUserLocation'
import { usePrefs } from '../../store/prefs'
import { useActivity } from '../../store/activity'
import { useSession } from '../../store/session'
import BagCard from '../../components/BagCard'
import BottomSheet from '../../components/ui/BottomSheet'
import PhonePortal from '../../components/ui/PhonePortal'
import Button from '../../components/ui/Button'
import Chip from '../../components/ui/Chip'
import Input from '../../components/ui/Input'

const radiusOptions = [1, 2, 5, 10] as const
type TimeSlot = 'manana' | 'tarde' | 'noche'
const timeSlotLabels: Record<TimeSlot, string> = {
  manana: 'Mañana',
  tarde: 'Tarde',
  noche: 'Noche',
}

function bagTimeSlot(start: string): TimeSlot {
  const hour = Number(start.split(':')[0])
  if (hour < 12) return 'manana'
  if (hour < 18) return 'tarde'
  return 'noche'
}

export default function ExploreScreen() {
  const user = useSession((s) => s.user)
  const prefs = usePrefs()
  const { favorites, pushShown, markPushShown } = useActivity()
  const location = useUserLocation()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [radius, setRadius] = useState<number>(5)
  const [categories, setCategories] = useState<BagCategory[]>([])
  const [types, setTypes] = useState<RestaurantType[]>([])
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [push, setPush] = useState<{ name: string; id: string } | null>(null)

  const toggle = <T,>(list: T[], item: T, set: (v: T[]) => void) =>
    set(list.includes(item) ? list.filter((x) => x !== item) : [...list, item])

  /** Notificación push simulada (US10): un favorito publica bolsas */
  useEffect(() => {
    if (pushShown || favorites.length === 0) return
    const fav = restaurants.find(
      (r) =>
        favorites.includes(r.id) &&
        bags.some((b) => b.restaurantId === r.id && b.quantity > 0),
    )
    if (!fav) return
    const show = setTimeout(() => {
      setPush({ name: `${fav.name} · ${fav.branch}`, id: fav.id })
      markPushShown()
    }, 4000)
    return () => clearTimeout(show)
  }, [pushShown, favorites, markPushShown])

  useEffect(() => {
    if (!push) return
    const hide = setTimeout(() => setPush(null), 6000)
    return () => clearTimeout(hide)
  }, [push])

  const feed = useMemo(() => {
    const items = bags
      .map((bag) => {
        const restaurant = restaurants.find((r) => r.id === bag.restaurantId)!
        return {
          bag,
          restaurant,
          distanceKm: haversineKm(location, restaurant),
          match: matchBag(bag, prefs),
          status: pickupStatus(bag),
        }
      })
      // Ventana vencida: la oferta desaparece del feed (US3)
      .filter((i) => i.status !== 'expired')
      .filter((i) => i.distanceKm <= radius)
      .filter(
        (i) => categories.length === 0 || categories.includes(i.bag.category),
      )
      .filter((i) => types.length === 0 || types.includes(i.restaurant.type))
      .filter(
        (i) =>
          timeSlots.length === 0 ||
          timeSlots.includes(bagTimeSlot(i.bag.pickupStart)),
      )
      .filter((i) => !onlyFavorites || favorites.includes(i.restaurant.id))
      .filter((i) => {
        if (!query.trim()) return true
        const q = query.toLowerCase()
        return (
          i.restaurant.name.toLowerCase().includes(q) ||
          i.bag.title.toLowerCase().includes(q) ||
          i.restaurant.district.toLowerCase().includes(q)
        )
      })

    // Prioridad: alineadas a preferencias > con alertas > agotadas; luego distancia
    const rank = (i: (typeof items)[number]) => {
      if (i.bag.quantity === 0) return 2
      return i.match.aligned ? 0 : 1
    }
    return items.sort((a, b) => {
      const r = rank(a) - rank(b)
      if (r !== 0) return r
      const fav = Number(b.match.favoriteCategory) - Number(a.match.favoriteCategory)
      if (fav !== 0) return fav
      return a.distanceKm - b.distanceKm
    })
  }, [location, prefs, radius, categories, types, timeSlots, onlyFavorites, favorites, query])

  const activeFilters =
    categories.length + types.length + timeSlots.length +
    (onlyFavorites ? 1 : 0) + (radius !== 5 ? 1 : 0)

  return (
    <div className="relative">
      {/* Push simulada */}
      <PhonePortal>
        <AnimatePresence>
        {push && (
          <motion.button
            type="button"
            initial={{ y: -90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -90, opacity: 0 }}
            transition={{ type: 'spring', damping: 24, stiffness: 300 }}
            onClick={() => navigate(`/restaurante/${push.id}`)}
            className="absolute inset-x-3 top-3 z-40 flex items-center gap-3 rounded-2xl bg-neutral-900/95 p-3 text-left text-white shadow-xl backdrop-blur"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600">
              <Bell size={16} />
            </span>
            <span className="min-w-0 text-sm">
              <span className="font-bold">{push.name}</span>{' '}
              <span className="text-neutral-300">
                acaba de publicar bolsas sorpresa. ¡Resérvala antes de que se
                agoten!
              </span>
            </span>
          </motion.button>
          )}
        </AnimatePresence>
      </PhonePortal>

      {/* Header */}
      <header className="space-y-3 p-5 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-extrabold text-neutral-900">
              ¡Hola, {user?.name.split(' ')[0]}! 👋
            </h1>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-neutral-500">
              <MapPin size={12} className="text-brand-600" />
              {location.source === 'gps'
                ? 'Tu ubicación actual'
                : 'Miraflores (ubicación de referencia)'}
              {' · '}radio {radius} km
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-neutral-900/5"
            aria-label="Filtros"
          >
            <SlidersHorizontal size={18} className="text-neutral-700" />
            {activeFilters > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                {activeFilters}
              </span>
            )}
          </button>
        </div>
        <Input
          placeholder="Busca restaurantes, bolsas o distritos..."
          icon={<Search size={18} />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </header>

      {/* Feed */}
      <div className="space-y-4 p-5 pt-1">
        {feed.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <span className="text-4xl">🔍</span>
            <p className="font-semibold text-neutral-700">
              No hay bolsas con esos filtros
            </p>
            <p className="max-w-xs text-sm text-neutral-500">
              Prueba ampliar el radio de distancia o quitar algún filtro.
            </p>
          </div>
        ) : (
          feed.map((item) => (
            <BagCard
              key={item.bag.id}
              bag={item.bag}
              restaurant={item.restaurant}
              distanceKm={item.distanceKm}
              match={item.match}
              soldOut={item.bag.quantity === 0}
            />
          ))
        )}
      </div>

      {/* Filtros */}
      <BottomSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filtros"
      >
        <div className="space-y-5">
          <section>
            <h3 className="mb-2 text-sm font-bold text-neutral-700">
              Distancia máxima
            </h3>
            <div className="flex gap-2">
              {radiusOptions.map((km) => (
                <Chip
                  key={km}
                  selected={radius === km}
                  onToggle={() => setRadius(km)}
                >
                  {km} km
                </Chip>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-2 text-sm font-bold text-neutral-700">
              Tipo de comida
            </h3>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(categoryLabels) as BagCategory[]).map((c) => (
                <Chip
                  key={c}
                  selected={categories.includes(c)}
                  onToggle={() => toggle(categories, c, setCategories)}
                >
                  {categoryLabels[c]}
                </Chip>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-2 text-sm font-bold text-neutral-700">
              Tipo de comercio
            </h3>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(restaurantTypeLabels) as RestaurantType[]).map((t) => (
                <Chip
                  key={t}
                  selected={types.includes(t)}
                  onToggle={() => toggle(types, t, setTypes)}
                >
                  {restaurantTypeLabels[t]}
                </Chip>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-2 text-sm font-bold text-neutral-700">
              Horario de recojo
            </h3>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(timeSlotLabels) as TimeSlot[]).map((slot) => (
                <Chip
                  key={slot}
                  selected={timeSlots.includes(slot)}
                  onToggle={() => toggle(timeSlots, slot, setTimeSlots)}
                >
                  {timeSlotLabels[slot]}
                </Chip>
              ))}
            </div>
          </section>

          <section>
            <Chip
              selected={onlyFavorites}
              onToggle={() => setOnlyFavorites(!onlyFavorites)}
            >
              ❤️ Solo mis favoritos
            </Chip>
          </section>

          <div className="flex gap-3 pt-1">
            <Button
              variant="outline"
              fullWidth
              onClick={() => {
                setRadius(5)
                setCategories([])
                setTypes([])
                setTimeSlots([])
                setOnlyFavorites(false)
              }}
            >
              Limpiar
            </Button>
            <Button fullWidth onClick={() => setFiltersOpen(false)}>
              Ver {feed.length} bolsas
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  )
}
