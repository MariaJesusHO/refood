import { Link } from 'react-router-dom'
import { CheckCircle2, ChevronRight, Clock, QrCode } from 'lucide-react'
import { useCatalog } from '../../lib/catalog'
import { restaurants } from '../../data/restaurants'
import { formatWindow } from '../../lib/pickup'
import { useActivity, type Order } from '../../store/activity'
import ScreenHeader from '../../components/ui/ScreenHeader'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'

function OrderCard({ order }: { order: Order }) {
  const bags = useCatalog()
  const bag = bags.find((b) => b.id === order.bagId)!
  const restaurant = restaurants.find((r) => r.id === order.restaurantId)!
  const active = order.status === 'reserved'

  return (
    <Link to={`/pedidos/${order.id}`} className="block">
      <Card padded={false} className={active ? '' : 'opacity-80'}>
        <div className="flex gap-3 p-3">
          <img
            src={bag.image}
            alt={bag.title}
            className="h-20 w-20 shrink-0 rounded-2xl object-cover"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate font-display font-extrabold text-neutral-900">
                {restaurant.name} · {restaurant.branch}
              </h3>
              <ChevronRight size={16} className="shrink-0 text-neutral-300" />
            </div>
            <p className="truncate text-sm text-neutral-600">
              {order.quantity} × {bag.title}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-neutral-500">
              <Clock size={11} /> {formatWindow(bag)} ·{' '}
              <b className="text-neutral-700">S/ {order.total.toFixed(2)}</b>
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {active ? (
                <>
                  <Badge variant="success" icon={<QrCode size={11} />}>
                    Listo para recoger
                  </Badge>
                  {order.paymentMethod === 'pickup' && (
                    <Badge variant="warning">Pago pendiente</Badge>
                  )}
                </>
              ) : (
                <>
                  <Badge variant="neutral" icon={<CheckCircle2 size={11} />}>
                    Recogido
                  </Badge>
                  {order.review && <Badge variant="brand">Reseña enviada</Badge>}
                  {order.complaint && (
                    <Badge variant="danger">Reclamo en revisión</Badge>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </Card>
    </Link>
  )
}

export default function OrdersScreen() {
  const orders = useActivity((s) => s.orders)
  const active = orders.filter((o) => o.status === 'reserved')
  const past = orders.filter((o) => o.status === 'picked_up')

  return (
    <div>
      <ScreenHeader title="Mis pedidos" />
      <div className="space-y-4 p-5 pt-2">
        {orders.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <span aria-hidden="true" className="text-4xl">🧾</span>
            <p className="font-semibold text-neutral-700">
              Aún no tienes pedidos
            </p>
            <p className="max-w-xs text-sm text-neutral-500">
              Reserva tu primera bolsa sorpresa y aparecerá aquí con su código
              QR de recojo.
            </p>
            <Link to="/">
              <Button variant="secondary">Explorar bolsas</Button>
            </Link>
          </div>
        )}

        {active.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-base font-extrabold text-neutral-800">
              Por recoger
            </h2>
            {active.map((o) => (
              <OrderCard key={o.id} order={o} />
            ))}
          </section>
        )}

        {past.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-base font-extrabold text-neutral-800">
              Historial
            </h2>
            {past.map((o) => (
              <OrderCard key={o.id} order={o} />
            ))}
          </section>
        )}
      </div>
    </div>
  )
}
