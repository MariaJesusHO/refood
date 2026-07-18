import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet'
import { divIcon } from 'leaflet'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, Clock, MapPin, Star } from 'lucide-react'
import { restaurants } from '../../data/restaurants'
import type { Bag } from '../../data/types'
import { useCatalog } from '../../lib/catalog'
import type { Restaurant } from '../../data/types'
import { formatDistance, haversineKm } from '../../lib/geo'
import { formatWindow, isBookable } from '../../lib/pickup'
import { withRemaining } from '../../lib/orders'
import { useUserLocation } from '../../lib/useUserLocation'
import { useActivity, type Order } from '../../store/activity'
import Badge from '../../components/ui/Badge'

type PinStatus = 'available' | 'low' | 'unavailable'

const pinColors: Record<PinStatus, string> = {
  available: '#16a34a',
  low: '#f59e0b',
  unavailable: '#9ca3af',
}

/** Estado del pin según las bolsas reservables del comercio (US12) */
function restaurantStatus(
  r: Restaurant,
  orders: Order[],
  catalog: Bag[],
): { status: PinStatus; count: number } {
  const active = catalog
    .filter((b) => b.restaurantId === r.id)
    .map((b) => withRemaining(b, orders))
    .filter((b) => isBookable(b))
  const count = active.reduce((sum, b) => sum + b.quantity, 0)
  if (count >= 3) return { status: 'available', count }
  if (count >= 1) return { status: 'low', count }
  return { status: 'unavailable', count: 0 }
}

function pinIcon(status: PinStatus, count: number) {
  const color = pinColors[status]
  return divIcon({
    className: '',
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    html: `
      <div style="position:relative;width:34px;height:42px;filter:drop-shadow(0 2px 3px rgb(0 0 0 / .35))">
        <svg viewBox="0 0 34 42" width="34" height="42">
          <path d="M17 1C8.2 1 1 8.1 1 16.8 1 28.5 17 41 17 41s16-12.5 16-24.2C33 8.1 25.8 1 17 1z"
                fill="${color}" stroke="white" stroke-width="2"/>
        </svg>
        <span style="position:absolute;top:7px;left:0;width:34px;text-align:center;
                     color:white;font-weight:800;font-size:13px;font-family:sans-serif">
          ${count > 0 ? count : '×'}
        </span>
      </div>`,
  })
}

const userIcon = divIcon({
  className: '',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  html: `<div style="width:18px;height:18px;border-radius:50%;background:#2563eb;
                border:3px solid white;box-shadow:0 0 0 2px rgb(37 99 235 / .3)"></div>`,
})

function DeselectOnMapClick({ onDeselect }: { onDeselect: () => void }) {
  useMapEvents({ click: onDeselect })
  return null
}

export default function MapScreen() {
  const location = useUserLocation()
  const navigate = useNavigate()
  const orders = useActivity((s) => s.orders)
  const catalog = useCatalog()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const pins = useMemo(
    () =>
      restaurants.map((r) => ({
        restaurant: r,
        ...restaurantStatus(r, orders, catalog),
        distanceKm: haversineKm(location, r),
      })),
    [location, orders, catalog],
  )

  const selected = pins.find((p) => p.restaurant.id === selectedId)
  const selectedBag = selected
    ? catalog
        .filter((b) => b.restaurantId === selected.restaurant.id)
        .map((b) => withRemaining(b, orders))
        .filter((b) => isBookable(b))
        .sort((a, b) => a.price - b.price)[0]
    : undefined

  return (
    <div className="relative h-full">
      <MapContainer
        center={[location.lat, location.lng]}
        zoom={14}
        className="h-full w-full"
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <DeselectOnMapClick onDeselect={() => setSelectedId(null)} />
        <Marker position={[location.lat, location.lng]} icon={userIcon} />
        {pins.map(({ restaurant, status, count }) => (
          <Marker
            key={restaurant.id}
            position={[restaurant.lat, restaurant.lng]}
            icon={pinIcon(status, count)}
            eventHandlers={{ click: () => setSelectedId(restaurant.id) }}
          />
        ))}
      </MapContainer>

      {/* Leyenda */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] flex justify-center p-3">
        <div className="flex gap-3 rounded-full bg-white/95 px-4 py-2 text-[11px] font-semibold text-neutral-600 shadow-md backdrop-blur">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: pinColors.available }} />
            Disponible
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: pinColors.low }} />
            Pocas bolsas
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: pinColors.unavailable }} />
            Agotado
          </span>
        </div>
      </div>

      {/* Tarjeta del comercio seleccionado */}
      <AnimatePresence>
        {selected && (
          <motion.button
            type="button"
            key={selected.restaurant.id}
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            onClick={() => navigate(`/restaurante/${selected.restaurant.id}`)}
            className="absolute inset-x-3 bottom-3 z-[500] flex gap-3 rounded-3xl bg-white p-3 text-left shadow-xl ring-1 ring-neutral-900/5"
          >
            <img
              src={selected.restaurant.image}
              alt={selected.restaurant.name}
              className="h-20 w-20 shrink-0 rounded-2xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="truncate font-display font-extrabold text-neutral-900">
                  {selected.restaurant.name} · {selected.restaurant.branch}
                </h3>
                <ChevronRight size={18} className="shrink-0 text-neutral-300" />
              </div>
              <p className="flex items-center gap-2 text-xs text-neutral-500">
                <span className="flex items-center gap-0.5" aria-label={`${selected.restaurant.rating} estrellas`}>
                  <Star size={11} aria-hidden className="fill-amber-400 text-amber-400" />
                  {selected.restaurant.rating}
                </span>
                <span className="flex items-center gap-0.5">
                  <MapPin size={11} /> {formatDistance(selected.distanceKm)}
                </span>
              </p>
              {selected.count > 0 && (
                <Badge
                  variant={selected.status === 'low' ? 'warning' : 'success'}
                  className="mt-1"
                >
                  {selected.count === 1
                    ? '1 bolsa disponible hoy'
                    : `${selected.count} bolsas disponibles hoy`}
                </Badge>
              )}
              {selectedBag ? (
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1 truncate text-xs text-neutral-500">
                    <Clock size={11} className="shrink-0" />
                    {formatWindow(selectedBag)}
                  </span>
                  <span className="shrink-0">
                    <span className="mr-1 text-xs text-neutral-400 line-through">
                      S/ {selectedBag.originalPrice.toFixed(2)}
                    </span>
                    <span className="font-display font-extrabold text-brand-700">
                      S/ {selectedBag.price.toFixed(2)}
                    </span>
                  </span>
                </div>
              ) : (
                <Badge variant="neutral" className="mt-1.5">
                  Sin bolsas por hoy
                </Badge>
              )}
            </div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
