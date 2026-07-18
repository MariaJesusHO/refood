import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Clock, Heart, MapPin, Star, TriangleAlert } from 'lucide-react'
import type { Bag, Restaurant } from '../data/types'
import type { BagMatch } from '../lib/preferences'
import { formatWindow } from '../lib/pickup'
import { formatDistance } from '../lib/geo'
import Badge from './ui/Badge'
import { dietTagLabels } from '../data/bags'
import { useActivity } from '../store/activity'

interface BagCardProps {
  bag: Bag
  restaurant: Restaurant
  distanceKm: number
  match: BagMatch
  /** Texto cuando la bolsa no es reservable (ej. "Agotado", "Recojo finalizado") */
  unavailableLabel?: string
}

export default function BagCard({
  bag,
  restaurant,
  distanceKm,
  match,
  unavailableLabel,
}: BagCardProps) {
  const navigate = useNavigate()
  const favorites = useActivity((s) => s.favorites)
  const toggleFavorite = useActivity((s) => s.toggleFavorite)
  const isFavorite = favorites.includes(restaurant.id)

  return (
    <motion.article
      layout
      whileTap={{ scale: 0.98 }}
      onClick={() => navigate(`/restaurante/${restaurant.id}`)}
      className={`cursor-pointer overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-neutral-900/5 ${
        unavailableLabel ? 'opacity-60 saturate-50' : ''
      }`}
    >
      <div className="relative h-32">
        <img
          src={bag.image}
          alt={bag.title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute left-3 top-3">
          <Badge
            variant={
              unavailableLabel
                ? 'neutral'
                : bag.quantity <= 2
                  ? 'warning'
                  : 'success'
            }
          >
            {unavailableLabel ??
              (bag.quantity <= 2
                ? `¡Quedan ${bag.quantity}!`
                : `${bag.quantity} disponibles`)}
          </Badge>
        </div>
        <button
          type="button"
          aria-label={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          onClick={(e) => {
            e.stopPropagation()
            toggleFavorite(restaurant.id)
          }}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur"
        >
          <Heart
            size={18}
            className={
              isFavorite ? 'fill-red-500 text-red-500' : 'text-neutral-500'
            }
          />
        </button>
      </div>

      <div className="space-y-1.5 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-display font-extrabold text-neutral-900">
              {restaurant.name} · {restaurant.branch}
            </h3>
            <p className="truncate text-sm text-neutral-600">{bag.title}</p>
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

        <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-neutral-500">
          <span className="flex items-center gap-1">
            <MapPin size={12} /> {formatDistance(distanceKm)}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} /> {formatWindow(bag)}
          </span>
          <span className="flex items-center gap-1" aria-label={`${restaurant.rating} estrellas`}>
            <Star size={12} aria-hidden className="fill-amber-400 text-amber-400" />
            {restaurant.rating}
          </span>
        </p>

        {(match.warnings.length > 0 ||
          bag.dietTags.length > 0 ||
          match.favoriteCategory) && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {match.warnings.map((w) => (
              <Badge key={w} variant="danger" icon={<TriangleAlert size={11} />}>
                {w}
              </Badge>
            ))}
            {match.favoriteCategory && (
              <Badge variant="brand">Tu categoría favorita</Badge>
            )}
            {bag.dietTags.map((tag) => (
              <Badge key={tag} variant="brand">
                {dietTagLabels[tag]}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </motion.article>
  )
}
