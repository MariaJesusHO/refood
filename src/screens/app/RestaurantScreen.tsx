import { useNavigate, useParams } from 'react-router-dom'
import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import { divIcon } from 'leaflet'
import {
  ChevronLeft,
  Clock,
  Heart,
  Navigation,
  MapPin,
  ShieldCheck,
  Star,
  TriangleAlert,
} from 'lucide-react'
import { restaurants, restaurantTypeLabels } from '../../data/restaurants'
import {
  allergenLabels,
  categoryLabels,
  dietTagLabels,
} from '../../data/bags'
import { reviewsByRestaurant } from '../../data/reviews'
import { formatDistance, haversineKm } from '../../lib/geo'
import { formatWindow, isBookable, pickupStatus } from '../../lib/pickup'
import { matchBag } from '../../lib/preferences'
import { withRemaining } from '../../lib/orders'
import { useCatalog } from '../../lib/catalog'
import { useUserLocation } from '../../lib/useUserLocation'
import { usePrefs } from '../../store/prefs'
import { useActivity } from '../../store/activity'
import { useSession } from '../../store/session'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'

const pin = divIcon({
  className: '',
  iconSize: [30, 38],
  iconAnchor: [15, 36],
  html: `<svg viewBox="0 0 34 42" width="30" height="38" style="filter:drop-shadow(0 2px 3px rgb(0 0 0 / .3))">
    <path d="M17 1C8.2 1 1 8.1 1 16.8 1 28.5 17 41 17 41s16-12.5 16-24.2C33 8.1 25.8 1 17 1z"
          fill="#16a34a" stroke="white" stroke-width="2"/>
    <circle cx="17" cy="16" r="5" fill="white"/>
  </svg>`,
})

function Stars({ rating, size = 13 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${rating} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          aria-hidden
          className={
            i <= Math.round(rating)
              ? 'fill-amber-400 text-amber-400'
              : 'fill-neutral-200 text-neutral-200'
          }
        />
      ))}
    </span>
  )
}

const dateFmt = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'long',
})

export default function RestaurantScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useUserLocation()
  const prefs = usePrefs()
  const favorites = useActivity((s) => s.favorites)
  const toggleFavorite = useActivity((s) => s.toggleFavorite)
  const orders = useActivity((s) => s.orders)
  const user = useSession((s) => s.user)
  const bags = useCatalog()

  const restaurant = restaurants.find((r) => r.id === id)
  if (!restaurant) {
    return (
      <div className="p-8 text-center text-sm text-neutral-500">
        Comercio no encontrado.
      </div>
    )
  }

  const isFavorite = favorites.includes(restaurant.id)
  const restaurantBags = bags
    .filter((b) => b.restaurantId === restaurant.id)
    .map((b) => withRemaining(b, orders))
  // Reseñas del usuario en esta sesión + reseñas de prueba
  const sessionReviews = orders
    .filter((o) => o.restaurantId === restaurant.id && o.review)
    .map((o) => ({
      id: `session-${o.id}`,
      restaurantId: restaurant.id,
      userName: user?.name ?? 'Tú',
      rating: o.review!.rating,
      date: o.review!.date.slice(0, 10),
      text: o.review!.text || 'Sin comentario.',
      reply: undefined,
    }))
  const reviews = [...sessionReviews, ...reviewsByRestaurant(restaurant.id)]
  const km = haversineKm(location, restaurant)

  return (
    <div className="pb-6">
      {/* Hero */}
      <div className="relative h-52">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-transparent" />
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Atrás"
          className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur"
        >
          <ChevronLeft size={22} className="text-neutral-800" />
        </button>
        <button
          type="button"
          onClick={() => toggleFavorite(restaurant.id)}
          aria-label={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur"
        >
          <Heart
            size={20}
            className={isFavorite ? 'fill-red-500 text-red-500' : 'text-neutral-600'}
          />
        </button>
      </div>

      {/* Encabezado */}
      <div className="space-y-2 p-5 pb-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-neutral-900">
            {restaurant.name}
          </h1>
          <p className="text-sm text-neutral-500">
            {restaurant.branch} · {restaurant.group} ·{' '}
            {restaurantTypeLabels[restaurant.type]}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="flex items-center gap-1 font-bold text-neutral-800">
            <Star size={14} className="fill-amber-400 text-amber-400" />
            {restaurant.rating}
            <span className="font-normal text-neutral-400">
              ({restaurant.reviewCount} calificaciones)
            </span>
          </span>
          <span className="flex items-center gap-1 text-neutral-500">
            <MapPin size={13} /> a {formatDistance(km)}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {restaurant.digesaVerified && (
            <Badge variant="verified" icon={<ShieldCheck size={12} />}>
              Verificado DIGESA
            </Badge>
          )}
          <Badge variant="neutral">{restaurant.district}</Badge>
        </div>
        <p className="text-sm leading-relaxed text-neutral-600">
          {restaurant.description}
        </p>
      </div>

      {/* Bolsas de hoy */}
      <section className="space-y-3 px-5 pb-2">
        <h2 className="font-display text-lg font-extrabold text-neutral-900">
          Bolsas de hoy
        </h2>
        {restaurantBags.length === 0 && (
          <p className="text-sm text-neutral-500">
            Este comercio no publicó bolsas hoy.
          </p>
        )}
        {restaurantBags.map((bag) => {
          const match = matchBag(bag, prefs)
          const status = pickupStatus(bag)
          const bookable = isBookable(bag)
          return (
            <Card key={bag.id} className={bookable ? '' : 'opacity-60'}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-bold text-neutral-900">{bag.title}</h3>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {categoryLabels[bag.category]} ·{' '}
                    <Clock size={11} className="mb-0.5 inline" />{' '}
                    {formatWindow(bag)}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs text-neutral-400 line-through">
                    S/ {bag.originalPrice.toFixed(2)}
                  </p>
                  <p className="font-display text-lg font-extrabold text-brand-700">
                    S/ {bag.price.toFixed(2)}
                  </p>
                </div>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                {bag.description}
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                <Badge variant="neutral">Contenido variable</Badge>
                {bag.dietTags.map((t) => (
                  <Badge key={t} variant="brand">
                    {dietTagLabels[t]}
                  </Badge>
                ))}
                {bag.allergens.map((a) => (
                  <Badge key={a} variant="warning">
                    {allergenLabels[a]}
                  </Badge>
                ))}
              </div>
              {match.warnings.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {match.warnings.map((w) => (
                    <Badge key={w} variant="danger" icon={<TriangleAlert size={11} />}>
                      {w}
                    </Badge>
                  ))}
                </div>
              )}
              <Button
                fullWidth
                className="mt-3"
                disabled={!bookable}
                onClick={() => navigate(`/reserva/${bag.id}`)}
              >
                {bag.quantity === 0
                  ? 'Agotado por hoy'
                  : status === 'expired'
                    ? 'Recojo finalizado'
                    : `Reservar · ${bag.quantity} disponibles`}
              </Button>
            </Card>
          )
        })}
      </section>

      {/* Ubicación */}
      <section className="space-y-2 p-5 pb-2">
        <h2 className="font-display text-lg font-extrabold text-neutral-900">
          Ubicación
        </h2>
        <p className="flex items-center gap-1 text-sm text-neutral-600">
          <MapPin size={14} className="shrink-0 text-brand-600" />
          {restaurant.address}, {restaurant.district}
        </p>
        <div className="h-40 overflow-hidden rounded-3xl ring-1 ring-neutral-900/5">
          <MapContainer
            center={[restaurant.lat, restaurant.lng]}
            zoom={16}
            className="h-full w-full"
            zoomControl={false}
            attributionControl={false}
            dragging={false}
            scrollWheelZoom={false}
            doubleClickZoom={false}
            touchZoom={false}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[restaurant.lat, restaurant.lng]} icon={pin} />
          </MapContainer>
        </div>
        <a
          href={`https://maps.google.com/?q=${restaurant.lat},${restaurant.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 underline-offset-2 hover:underline"
        >
          <Navigation size={14} />
          Cómo llegar
        </a>
      </section>

      {/* Reseñas */}
      <section className="space-y-3 p-5 pb-0">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-lg font-extrabold text-neutral-900">
            Reseñas
          </h2>
          <span className="flex items-center gap-1.5 text-sm text-neutral-500">
            <Stars rating={restaurant.rating} />
            <b className="text-neutral-800">{restaurant.rating}</b>
          </span>
        </div>
        {reviews.map((review) => (
          <Card key={review.id}>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-extrabold text-brand-700">
                {review.userName[0]}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-neutral-800">
                  {review.userName}
                </p>
                <p className="text-xs text-neutral-400">
                  {dateFmt.format(new Date(`${review.date}T12:00:00`))} ·
                  compra verificada
                </p>
              </div>
              <Stars rating={review.rating} size={12} />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              {review.text}
            </p>
            {review.reply && (
              <div className="mt-2 rounded-2xl bg-neutral-50 p-3">
                <p className="text-xs font-bold text-neutral-700">
                  Respuesta de {restaurant.name}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                  {review.reply.text}
                </p>
              </div>
            )}
          </Card>
        ))}
        <p className="pt-1 text-center text-xs text-neutral-400">
          Podrás escribir tu reseña después de recoger una bolsa.
        </p>
      </section>
    </div>
  )
}
