import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { restaurants } from '../../data/restaurants'
import { useCatalog } from '../../lib/catalog'
import { useActivity } from '../../store/activity'
import { useUserLocation } from '../../lib/useUserLocation'
import { haversineKm } from '../../lib/geo'
import { pickupStatus, isBookable } from '../../lib/pickup'
import { withRemaining } from '../../lib/orders'
import { matchBag } from '../../lib/preferences'
import { usePrefs } from '../../store/prefs'
import BagCard from '../../components/BagCard'
import ScreenHeader from '../../components/ui/ScreenHeader'
import Button from '../../components/ui/Button'

export default function FavoritesScreen() {
  const favorites = useActivity((s) => s.favorites)
  const orders = useActivity((s) => s.orders)
  const catalog = useCatalog()
  const location = useUserLocation()
  const prefs = usePrefs()
  const navigate = useNavigate()

  const favRestaurants = useMemo(
    () => restaurants.filter((r) => favorites.includes(r.id)),
    [favorites],
  )

  const bagsByRestaurant = useMemo(() => {
    return favRestaurants.map((r) => {
      const bags = catalog
        .filter((b) => b.restaurantId === r.id)
        .map((b) => withRemaining(b, orders))
        .filter((b) => pickupStatus(b) !== 'expired')
      return { restaurant: r, bags }
    })
  }, [favRestaurants, catalog, orders])

  if (favorites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-8 pt-16 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
          <Heart size={36} className="text-red-300" />
        </div>
        <div>
          <h2 className="font-display text-lg font-extrabold text-neutral-800">
            Aún no tienes favoritos
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Toca el corazón en cualquier bolsa o restaurante para guardarlo aquí.
          </p>
        </div>
        <Button onClick={() => navigate('/')}>Explorar restaurantes</Button>
      </div>
    )
  }

  return (
    <div>
      <ScreenHeader title="Favoritos" />
      <div className="space-y-6 p-5 pt-2">
        {bagsByRestaurant.map(({ restaurant, bags }) => (
          <section key={restaurant.id}>
            <button
              type="button"
              onClick={() => navigate(`/restaurante/${restaurant.id}`)}
              className="mb-3 flex w-full items-center gap-2 text-left"
            >
              <Heart size={14} className="shrink-0 fill-red-500 text-red-500" />
              <span className="font-display font-extrabold text-neutral-800">
                {restaurant.name} · {restaurant.branch}
              </span>
              <span className="ml-auto text-xs text-neutral-400">
                {restaurant.district}
              </span>
            </button>

            {bags.length === 0 ? (
              <div className="rounded-3xl bg-neutral-50 p-4 text-center text-sm text-neutral-400">
                Sin bolsas disponibles hoy
              </div>
            ) : (
              <div className="space-y-3">
                {bags.map((bag) => {
                  const distanceKm = haversineKm(
                    location.lat,
                    location.lng,
                    restaurant.lat,
                    restaurant.lng,
                  )
                  const match = matchBag(bag, prefs)
                  const bookable = isBookable(bag)
                  return (
                    <BagCard
                      key={bag.id}
                      bag={bag}
                      restaurant={restaurant}
                      distanceKm={distanceKm}
                      match={match}
                      unavailableLabel={
                        !bookable
                          ? bag.quantity === 0
                            ? 'Agotado'
                            : 'Recojo finalizado'
                          : undefined
                      }
                    />
                  )
                })}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
