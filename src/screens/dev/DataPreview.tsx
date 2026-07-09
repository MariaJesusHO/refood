import { MapPin, ShieldCheck, Star } from 'lucide-react'
import { restaurants, restaurantTypeLabels } from '../../data/restaurants'
import { bags, categoryLabels, allergenLabels, dietTagLabels } from '../../data/bags'
import { reviewsByRestaurant } from '../../data/reviews'
import { DEFAULT_LOCATION, haversineKm, formatDistance } from '../../lib/geo'
import { formatWindow, isBookable, pickupStatus } from '../../lib/pickup'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'

/** Temporary screen to review the mock dataset. Not part of the final app. */
export default function DataPreview() {
  return (
    <div className="space-y-4 p-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand-700">
          Mock data — {restaurants.length} comercios, {bags.length} bolsas
        </h1>
        <p className="text-sm text-neutral-500">
          Distancias desde Parque Kennedy (ubicación por defecto). Galería
          temporal para revisión.
        </p>
      </div>

      {restaurants.map((r) => {
        const rBags = bags.filter((b) => b.restaurantId === r.id)
        const rReviews = reviewsByRestaurant(r.id)
        const km = haversineKm(DEFAULT_LOCATION, r)
        return (
          <Card key={r.id} padded={false}>
            <img
              src={r.image}
              alt={r.name}
              className="h-32 w-full object-cover"
              loading="lazy"
            />
            <div className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display font-extrabold">
                    {r.name} · {r.branch}
                  </h2>
                  <p className="text-xs text-neutral-500">
                    {r.group} · {restaurantTypeLabels[r.type]} · {r.district}
                  </p>
                </div>
                <span className="flex items-center gap-1 text-sm font-bold text-neutral-700">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  {r.rating}
                  <span className="font-normal text-neutral-400">
                    ({r.reviewCount})
                  </span>
                </span>
              </div>
              <p className="flex items-center gap-1 text-xs text-neutral-500">
                <MapPin size={12} /> {r.address} · a {formatDistance(km)}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {r.digesaVerified && (
                  <Badge variant="verified" icon={<ShieldCheck size={12} />}>
                    Verificado DIGESA
                  </Badge>
                )}
                <Badge variant="neutral">
                  {rReviews.length} reseñas de prueba
                </Badge>
              </div>

              {rBags.map((b) => {
                const status = pickupStatus(b)
                return (
                  <div
                    key={b.id}
                    className="rounded-2xl bg-neutral-50 p-3 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{b.title}</span>
                      <span className="whitespace-nowrap">
                        <span className="mr-1 text-xs text-neutral-400 line-through">
                          S/ {b.originalPrice.toFixed(2)}
                        </span>
                        <span className="font-display font-extrabold text-brand-700">
                          S/ {b.price.toFixed(2)}
                        </span>
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-neutral-500">
                      {categoryLabels[b.category]} · Recojo {formatWindow(b)} ·{' '}
                      {b.quantity} und. · {b.kgFood} kg / {b.kgCo2} kg CO₂
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      <Badge
                        variant={
                          !isBookable(b)
                            ? 'neutral'
                            : status === 'active'
                              ? 'success'
                              : 'warning'
                        }
                      >
                        {b.quantity === 0
                          ? 'Agotado'
                          : status === 'expired'
                            ? 'Recojo finalizado por hoy'
                            : status === 'active'
                              ? 'Recojo ahora'
                              : 'Disponible hoy'}
                      </Badge>
                      {b.dietTags.map((tag) => (
                        <Badge key={tag} variant="brand">
                          {dietTagLabels[tag]}
                        </Badge>
                      ))}
                      {b.allergens.map((a) => (
                        <Badge key={a} variant="warning">
                          {allergenLabels[a]}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        )
      })}
    </div>
  )
}
