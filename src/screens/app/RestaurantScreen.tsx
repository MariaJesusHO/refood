import { useParams } from 'react-router-dom'
import ScreenHeader from '../../components/ui/ScreenHeader'
import { restaurants } from '../../data/restaurants'

export default function RestaurantScreen() {
  const { id } = useParams()
  const restaurant = restaurants.find((r) => r.id === id)

  return (
    <div>
      <ScreenHeader title={restaurant?.name ?? 'Restaurante'} back />
      <div className="flex flex-col items-center gap-2 p-8 pt-16 text-center">
        <span className="text-4xl">🏪</span>
        <p className="text-sm text-neutral-500">
          Detalle del restaurante — en construcción (Paso 8)
        </p>
      </div>
    </div>
  )
}
