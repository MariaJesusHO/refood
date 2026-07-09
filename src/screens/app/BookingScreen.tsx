import { useParams } from 'react-router-dom'
import ScreenHeader from '../../components/ui/ScreenHeader'
import { bags } from '../../data/bags'

export default function BookingScreen() {
  const { bagId } = useParams()
  const bag = bags.find((b) => b.id === bagId)

  return (
    <div>
      <ScreenHeader title={bag?.title ?? 'Reserva'} back />
      <div className="flex flex-col items-center gap-2 p-8 pt-16 text-center">
        <span className="text-4xl">🛍️</span>
        <p className="text-sm text-neutral-500">
          Reserva y pago — en construcción (Paso 9)
        </p>
      </div>
    </div>
  )
}
