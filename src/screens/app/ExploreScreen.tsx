import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpDown, Bell, Clock, Info, MapPin, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { restaurants, restaurantTypeLabels } from '../../data/restaurants'
import { categoryLabels } from '../../data/bags'
import { useCatalog } from '../../lib/catalog'
import type { BagCategory, RestaurantType } from '../../data/types'
import { haversineKm } from '../../lib/geo'
import { pickupStatus } from '../../lib/pickup'
import { withRemaining } from '../../lib/orders'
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

const radiusOptions = [1, 2, 5, 10, 'all'] as const
type Radius = (typeof radiusOptions)[number]
type TimeSlot = 'manana' | 'tarde' | 'noche'
type SortKey = 'relevance' | 'price' | 'distance' | 'rating'
const sortLabels: Record<SortKey, string> = {
  relevance: 'Relevancia',
  price: 'Precio: menor primero',
  distance: 'Distancia',
  rating: 'Calificación',
}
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
  const { favorites, pushShown, markPushShown, orders } = useActivity()
  const bags = useCatalog()
  const location = useUserLocation()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('refood-recent-searches') ?? '[]') }
    catch { return [] }
  })
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [sort, setSort] = useState<SortKey>('relevance')
  const [radius, setRadius] = useState<Radius>(5)
  const [categories, setCategories] = useState<BagCategory[]>([])
  const [types, setTypes] = useState<RestaurantType[]>([])
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [tooltipOpen, setTooltipOpen] = useState(false)
  const [push, setPush] = useState<{ name: string; id: string } | null>(null)

  const toggle = <T,>(list: T[], item: T, set: (v: T[]) => void) =>
    set(list.includes(item) ? list.filter((x) => x !== item) : [...list, item])

  const addToHistory = (q: string) => {
    const trimmed = q.trim()
    if (trimmed.length < 2) return
    const updated = [trimmed, ...recentSearches.filter((s) => s !== trimmed)].slice(0, 5)
    setRecentSearches(updated)
    localStorage.setItem('refood-recent-searches', JSON.stringify(updated))
  }
  const clearHistory = () => {
    setRecentSearches([])
    localStorage.removeItem('refood-recent-searches')
  }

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
  }, [pushShown, favorites, markPushShown, bags])

  useEffect(() => {
    if (!push) return
    const hide = setTimeout(() => setPush(null), 6000)
    return () => clearTimeout(hide)
  }, [push])

  // Con búsqueda activa el usuario quiere ENCONTRAR un comercio: se ignoran
  // el radio y la disponibilidad (los no reservables salen atenuados).
  const hasQuery = query.trim().length > 0

  const feed = useMemo(() => {
    const items = bags
      .map((rawBag) => {
        const bag = withRemaining(rawBag, orders)
        const restaurant = restaurants.find((r) => r.id === bag.restaurantId)!
        return {
          bag,
          restaurant,
          distanceKm: haversineKm(location, restaurant),
          match: matchBag(bag, prefs),
          status: pickupStatus(bag),
        }
      })
      .filter(
        (i) => hasQuery || radius === 'all' || i.distanceKm <= radius,
      )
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
        if (!hasQuery) return true
        const q = query.toLowerCase()
        return (
          i.restaurant.name.toLowerCase().includes(q) ||
          i.bag.title.toLowerCase().includes(q) ||
          i.restaurant.district.toLowerCase().includes(q)
        )
      })

    // Reservables: alineadas a preferencias primero, luego con alertas; por distancia.
    // No reservables (agotadas o ventana vencida, US3): sección aparte, atenuadas.
    const isUnavailable = (i: (typeof items)[number]) =>
      i.bag.quantity === 0 || i.status === 'expired'

    const available = items
      .filter((i) => !isUnavailable(i))
      .sort((a, b) => {
        if (sort === 'price') return a.bag.price - b.bag.price
        if (sort === 'distance') return a.distanceKm - b.distanceKm
        if (sort === 'rating') return b.restaurant.rating - a.restaurant.rating
        // relevance: prefs alignment → favorite category → distance
        const r = Number(!a.match.aligned) - Number(!b.match.aligned)
        if (r !== 0) return r
        const fav =
          Number(b.match.favoriteCategory) - Number(a.match.favoriteCategory)
        if (fav !== 0) return fav
        return a.distanceKm - b.distanceKm
      })
    const unavailable = items
      .filter(isUnavailable)
      .sort((a, b) => a.distanceKm - b.distanceKm)

    return { available, unavailable }
  }, [location, prefs, sort, radius, categories, types, timeSlots, onlyFavorites, favorites, query, hasQuery, orders, bags])

  const activeFilters =
    categories.length + types.length + timeSlots.length +
    (onlyFavorites ? 1 : 0) + (radius !== 5 ? 1 : 0) + (sort !== 'relevance' ? 1 : 0)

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
              {' · '}
              {radius === 'all' ? 'toda la ciudad' : `radio ${radius} km`}
            </p>
          </div>
          <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/refi')}
            aria-label="Hablar con Refi, tu asistente"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm"
          >
            <Sparkles size={18} />
          </button>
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
        </div>
        <div className="relative">
          <Input
            placeholder="Busca restaurantes, bolsas o distritos..."
            icon={<Search size={18} />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
            onKeyDown={(e) => { if (e.key === 'Enter') addToHistory(query) }}
          />
          <AnimatePresence>
            {searchFocused && !hasQuery && recentSearches.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="absolute left-0 right-0 top-full z-10 mt-1 rounded-2xl bg-white p-3 shadow-lg ring-1 ring-neutral-900/8"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1 text-xs font-semibold text-neutral-500">
                    <Clock size={12} /> Búsquedas recientes
                  </span>
                  <button
                    type="button"
                    onClick={clearHistory}
                    className="text-xs text-neutral-400 hover:text-red-500"
                  >
                    Limpiar
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recentSearches.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => { setQuery(s); addToHistory(s) }}
                      className="flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1 text-sm text-neutral-700 hover:bg-brand-50 hover:text-brand-700"
                    >
                      {s}
                      <X
                        size={12}
                        className="text-neutral-400"
                        onClick={(e) => {
                          e.stopPropagation()
                          const updated = recentSearches.filter((x) => x !== s)
                          setRecentSearches(updated)
                          localStorage.setItem('refood-recent-searches', JSON.stringify(updated))
                        }}
                      />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Feed */}
      <div className="space-y-4 p-5 pt-1">
        {feed.available.length === 0 && feed.unavailable.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <span aria-hidden="true" className="text-4xl">🔍</span>
            <p className="font-semibold text-neutral-700">
              No hay bolsas con esos filtros
            </p>
            <p className="max-w-xs text-sm text-neutral-500">
              Prueba ampliar el radio de distancia o quitar algún filtro.
            </p>
          </div>
        )}

        {feed.available.length > 0 && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setTooltipOpen(true)}
              className="flex items-center gap-1.5 text-sm font-bold text-neutral-700 underline-offset-2 hover:underline"
            >
              Bolsas disponibles
              <Info size={14} className="text-neutral-400" />
            </button>
            <span className="text-xs text-neutral-400">
              {sortLabels[sort]}
            </span>
          </div>
        )}

        {feed.available.map((item) => (
          <BagCard
            key={item.bag.id}
            bag={item.bag}
            restaurant={item.restaurant}
            distanceKm={item.distanceKm}
            match={item.match}
          />
        ))}

        {feed.unavailable.length > 0 && (
          <>
            <div className="pt-2">
              <h2 className="font-display text-base font-extrabold text-neutral-700">
                Ya no disponibles hoy
              </h2>
              <p className="text-xs text-neutral-400">
                Márcalos como favoritos ❤️ y te avisaremos cuando publiquen
                nuevas bolsas.
              </p>
            </div>
            {feed.unavailable.map((item) => (
              <BagCard
                key={item.bag.id}
                bag={item.bag}
                restaurant={item.restaurant}
                distanceKm={item.distanceKm}
                match={item.match}
                unavailableLabel={
                  item.bag.quantity === 0
                    ? 'Agotado'
                    : 'Recojo finalizado por hoy'
                }
              />
            ))}
          </>
        )}
      </div>

      {/* Filtros */}
      <BottomSheet
        open={tooltipOpen}
        onClose={() => setTooltipOpen(false)}
        title="¿Qué es una bolsa sorpresa?"
      >
        <p className="text-sm leading-relaxed text-neutral-600">
          Es una bolsa con alimentos del día que restaurantes, panaderías y
          hoteles no pudieron vender pero están en perfecto estado. El contenido
          varía según los excedentes de cada local — por eso es una sorpresa.
          Las pagas hasta un 70 % más barata y evitas que esa comida se desperdicie.
        </p>
        <Button fullWidth className="mt-4" onClick={() => setTooltipOpen(false)}>
          Entendido
        </Button>
      </BottomSheet>

      <BottomSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filtros"
      >
        <div className="space-y-5">
          <section>
            <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-neutral-700">
              <ArrowUpDown size={14} className="text-neutral-400" />
              Ordenar por
            </h3>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(sortLabels) as SortKey[]).map((key) => (
                <Chip key={key} selected={sort === key} onToggle={() => setSort(key)}>
                  {sortLabels[key]}
                </Chip>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-2 text-sm font-bold text-neutral-700">
              Distancia máxima
            </h3>
            <div className="flex flex-wrap gap-2">
              {radiusOptions.map((km) => (
                <Chip
                  key={km}
                  selected={radius === km}
                  onToggle={() => setRadius(km)}
                >
                  {km === 'all' ? 'Todos' : `${km} km`}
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
                setSort('relevance')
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
              Ver {feed.available.length}{' '}
              {feed.available.length === 1 ? 'bolsa' : 'bolsas'}
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  )
}
