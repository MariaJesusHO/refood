import { useState } from 'react'
import {
  Banknote,
  CheckCircle2,
  ScanLine,
  TriangleAlert,
} from 'lucide-react'
import { restaurants } from '../../data/restaurants'
import { useCatalog } from '../../lib/catalog'
import { isBookable } from '../../lib/pickup'
import { withRemaining } from '../../lib/orders'
import { useActivity, paymentMethodLabels, type Order } from '../../store/activity'
import { useBusiness } from '../../store/business'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

type Result =
  | { kind: 'found'; order: Order }
  | { kind: 'used'; order: Order }
  | { kind: 'invalid' }
  | null

export default function ValidateScreen() {
  const account = useBusiness((s) => s.account)!
  const orders = useActivity((s) => s.orders)
  const markPickedUp = useActivity((s) => s.markPickedUp)
  const addOrder = useActivity((s) => s.addOrder)
  const catalog = useCatalog()
  const branches = restaurants.filter((r) => r.group === account)
  const branchIds = new Set(branches.map((r) => r.id))

  const [code, setCode] = useState('')
  const [result, setResult] = useState<Result>(null)
  const [delivered, setDelivered] = useState(false)

  const lookup = (raw: string) => {
    setDelivered(false)
    const normalized = raw.trim().toUpperCase().replace('REFOOD|', '')
    const order = orders.find(
      (o) => o.id === normalized && branchIds.has(o.restaurantId),
    )
    if (!order) setResult({ kind: 'invalid' })
    else if (order.status === 'picked_up') setResult({ kind: 'used', order })
    else setResult({ kind: 'found', order })
  }

  /**
   * Demo: toma la reserva pendiente más reciente de este grupo; si no hay
   * ninguna, simula que un cliente acaba de reservar (pago al recoger).
   */
  const scanDemo = () => {
    const pending = orders.find(
      (o) => o.status === 'reserved' && branchIds.has(o.restaurantId),
    )
    if (pending) {
      setCode(pending.id)
      lookup(pending.id)
      return
    }
    const bag = catalog
      .map((b) => withRemaining(b, orders))
      .find((b) => branchIds.has(b.restaurantId) && isBookable(b))
    if (!bag) {
      setResult({ kind: 'invalid' })
      return
    }
    const created = addOrder({
      bagId: bag.id,
      restaurantId: bag.restaurantId,
      quantity: 1,
      total: bag.price,
      paymentMethod: 'pickup',
      cashAmount: bag.price <= 20 ? 20 : 50,
    })
    setCode(created.id)
    setDelivered(false)
    setResult({ kind: 'found', order: created })
  }

  const order = result && result.kind !== 'invalid' ? result.order : null
  const bag = order ? catalog.find((b) => b.id === order.bagId) : null
  const restaurant = order
    ? restaurants.find((r) => r.id === order.restaurantId)
    : null

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <header>
        <h1 className="font-display text-2xl font-extrabold text-neutral-900">
          Validar recojo
        </h1>
        <p className="text-sm text-neutral-500">
          Escanea el QR del cliente o escribe su código para entregar la bolsa
          (US8).
        </p>
      </header>

      <Card className="space-y-3">
        <Input
          label="Código del cliente"
          placeholder="RF-XXXXX"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <div className="flex gap-3">
          <Button fullWidth onClick={() => lookup(code)} disabled={!code.trim()}>
            Validar código
          </Button>
          <Button variant="secondary" fullWidth onClick={scanDemo}>
            <ScanLine size={16} /> Escanear QR (demo)
          </Button>
        </div>
        <p className="text-xs text-neutral-400">
          Demo: "Escanear QR" toma la última reserva pendiente hecha desde la
          app en este navegador o, si no hay ninguna, simula la reserva de un
          cliente.
        </p>
      </Card>

      {result?.kind === 'invalid' && (
        <Card className="flex items-center gap-3 border border-red-100 bg-red-50">
          <TriangleAlert size={22} className="shrink-0 text-red-600" />
          <div>
            <p className="font-bold text-red-700">Código inválido</p>
            <p className="text-sm text-red-600/80">
              No existe una reserva con ese código para tus locales. Verifica
              con el cliente.
            </p>
          </div>
        </Card>
      )}

      {result?.kind === 'used' && order && (
        <Card className="flex items-center gap-3 border border-amber-200 bg-amber-50">
          <TriangleAlert size={22} className="shrink-0 text-amber-600" />
          <div>
            <p className="font-bold text-amber-800">Código ya utilizado</p>
            <p className="text-sm text-amber-700/80">
              El pedido {order.id} ya fue entregado
              {order.pickedUpAt &&
                ` el ${new Intl.DateTimeFormat('es-PE', {
                  day: 'numeric',
                  month: 'long',
                  hour: 'numeric',
                  minute: '2-digit',
                }).format(new Date(order.pickedUpAt))}`}
              . Posible intento de doble recojo.
            </p>
          </div>
        </Card>
      )}

      {result?.kind === 'found' && order && bag && restaurant && (
        <Card className="space-y-3 border-2 border-brand-200">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-neutral-900">
              Pedido {order.id}
            </h2>
            <Badge variant="success">Reserva válida</Badge>
          </div>
          <div className="flex gap-3">
            <img
              src={bag.image}
              alt={bag.title}
              className="h-16 w-16 rounded-2xl object-cover"
            />
            <div className="text-sm">
              <p className="font-bold text-neutral-900">
                {order.quantity} × {bag.title}
              </p>
              <p className="text-neutral-500">
                {restaurant.name} · {restaurant.branch}
              </p>
            </div>
          </div>

          {/* Cobro al recoger, con vuelto (US11 + patrón PedidosYa) */}
          {order.paymentMethod === 'pickup' ? (
            <div className="rounded-2xl bg-amber-50 p-3">
              <p className="flex items-center gap-1.5 font-bold text-amber-800">
                <Banknote size={16} /> Cobrar S/ {order.total.toFixed(2)} al
                entregar
              </p>
              <p className="mt-0.5 text-sm text-amber-700/80">
                {order.cashAmount
                  ? `El cliente pagará con S/ ${order.cashAmount}: prepara S/ ${(order.cashAmount - order.total).toFixed(2)} de vuelto.`
                  : 'El cliente pagará con monto exacto, Yape o tarjeta en el local.'}
              </p>
            </div>
          ) : (
            <Badge variant="success">
              Pagado en la app con {paymentMethodLabels[order.paymentMethod]}
            </Badge>
          )}

          {delivered ? (
            <div className="flex items-center gap-2 rounded-2xl bg-brand-50 p-3 text-brand-800">
              <CheckCircle2 size={20} />
              <p className="text-sm font-bold">
                Entrega confirmada. ¡Bolsa rescatada! 🎉
              </p>
            </div>
          ) : (
            <Button
              fullWidth
              size="lg"
              onClick={() => {
                markPickedUp(order.id)
                setDelivered(true)
              }}
            >
              Confirmar entrega
            </Button>
          )}
        </Card>
      )}
    </div>
  )
}
