import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import {
  AlertTriangle,
  Apple,
  Banknote,
  Check,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { useCatalog } from '../../lib/catalog'
import { restaurants } from '../../data/restaurants'
import { formatWindow, isBookable } from '../../lib/pickup'
import { withRemaining } from '../../lib/orders'
import { useActivity, type Order, type PaymentMethod } from '../../store/activity'
import ScreenHeader from '../../components/ui/ScreenHeader'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import BottomSheet from '../../components/ui/BottomSheet'

interface MethodOption {
  id: PaymentMethod
  label: string
  note?: string
  icon: React.ReactNode
}

const methods: MethodOption[] = [
  {
    id: 'yape',
    label: 'Yape',
    icon: (
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#742284] font-display text-sm font-extrabold text-white">
        Y
      </span>
    ),
  },
  {
    id: 'plin',
    label: 'Plin',
    icon: (
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00c8b3] font-display text-sm font-extrabold text-white">
        P
      </span>
    ),
  },
  {
    id: 'card',
    label: 'Tarjeta de crédito o débito',
    icon: (
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-800 text-white">
        <CreditCard size={18} />
      </span>
    ),
  },
  {
    id: 'applepay',
    label: 'Apple Pay',
    icon: (
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white">
        <Apple size={18} />
      </span>
    ),
  },
  {
    id: 'pickup',
    label: 'Pagar al recoger',
    note: 'Paga en el local al validar tu QR: en efectivo, Yape o tarjeta.',
    icon: (
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
        <Banknote size={18} />
      </span>
    ),
  },
]

type Stage = 'form' | 'confirm' | 'processing' | 'success' | 'failed'

export default function BookingScreen() {
  const { bagId } = useParams()
  const navigate = useNavigate()
  const orders = useActivity((s) => s.orders)
  const addOrder = useActivity((s) => s.addOrder)
  const bags = useCatalog()

  const [quantity, setQuantity] = useState(1)
  const [method, setMethod] = useState<PaymentMethod>('yape')
  /** Con cuánto pagará en el local: 'exact' | 'digital' | monto en soles */
  const [cashWith, setCashWith] = useState<'exact' | 'digital' | number>('exact')
  const [stage, setStage] = useState<Stage>('form')
  const [order, setOrder] = useState<Order | null>(null)

  const rawBag = bags.find((b) => b.id === bagId)
  const restaurant = rawBag
    ? restaurants.find((r) => r.id === rawBag.restaurantId)
    : undefined

  if (!rawBag || !restaurant) {
    return (
      <div className="p-8 text-center text-sm text-neutral-500">
        Bolsa no encontrada.
      </div>
    )
  }

  const bag = withRemaining(rawBag, orders)
  // Si acaba de reservar (success), la bolsa puede haber quedado en 0: no bloquear esa vista
  if (stage === 'form' && !isBookable(bag)) {
    return (
      <div>
        <ScreenHeader title="Reserva" back />
        <div className="flex flex-col items-center gap-2 p-8 pt-16 text-center">
          <span aria-hidden="true" className="text-4xl">😞</span>
          <p className="font-semibold text-neutral-700">
            Esta bolsa ya no está disponible
          </p>
          <p className="text-sm text-neutral-500">
            Se agotó o su ventana de recojo terminó por hoy.
          </p>
        </div>
      </div>
    )
  }

  const total = bag.price * quantity
  const totalOriginal = bag.originalPrice * quantity
  const maxQty = Math.min(bag.quantity, 3)

  const processPayment = () => {
    setStage('processing')
    setTimeout(() => {
      // Simulate a ~25 % failure rate for digital payments (not cash on pickup)
      if (method !== 'pickup' && Math.random() < 0.25) {
        setStage('failed')
        return
      }
      const created = addOrder({
        bagId: bag.id,
        restaurantId: restaurant.id,
        quantity,
        total,
        paymentMethod: method,
        cashAmount:
          method === 'pickup' && typeof cashWith === 'number'
            ? cashWith
            : undefined,
      })
      setOrder(created)
      setStage('success')
    }, 1600)
  }

  const cashOptions = [20, 50, 100, 200].filter((amount) => amount >= total)

  return (
    <div className="min-h-full">
      <AnimatePresence mode="wait">
        {stage === 'failed' ? (
          <motion.div
            key="failed"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex min-h-full flex-col items-center px-6 pb-10 pt-12 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.1 }}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-500"
            >
              <AlertTriangle size={32} />
            </motion.div>
            <h1 className="mt-4 font-display text-2xl font-extrabold text-neutral-900">
              No se pudo procesar el pago
            </h1>
            <p className="mt-1 max-w-xs text-sm text-neutral-500">
              Tu banco rechazó la transacción. Puedes reintentar con el mismo
              método o elegir uno diferente — tu reserva sigue guardada.
            </p>
            <div className="mt-8 w-full space-y-2">
              <Button
                fullWidth
                size="lg"
                onClick={() => setStage('confirm')}
              >
                <RefreshCw size={18} /> Reintentar pago
              </Button>
              <Button
                fullWidth
                variant="outline"
                onClick={() => setStage('form')}
              >
                Cambiar método de pago
              </Button>
            </div>
          </motion.div>
        ) : stage !== 'success' ? (
          <motion.div key="form" exit={{ opacity: 0 }}>
            <ScreenHeader title="Confirma tu reserva" back />
            <div className="space-y-4 p-5 pt-2 pb-8">
              {/* Resumen */}
              <Card padded={false}>
                <img
                  src={bag.image}
                  alt={bag.title}
                  className="h-28 w-full object-cover"
                />
                <div className="space-y-1.5 p-4">
                  <h2 className="font-display font-extrabold text-neutral-900">
                    {bag.title}
                  </h2>
                  <p className="flex items-center gap-1 text-sm text-neutral-500">
                    <MapPin size={13} className="shrink-0" />
                    {restaurant.name} · {restaurant.branch}
                  </p>
                  <p className="flex items-center gap-1 text-sm text-neutral-500">
                    <Clock size={13} className="shrink-0" />
                    Recojo hoy, {formatWindow(bag)}
                  </p>
                  <Badge variant="neutral">Contenido variable</Badge>
                </div>
              </Card>

              {/* Cantidad */}
              <Card className="flex items-center justify-between">
                <span className="text-sm font-bold text-neutral-700">
                  Cantidad
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Menos"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => q - 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 disabled:opacity-30"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-6 text-center font-display text-lg font-extrabold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Más"
                    disabled={quantity >= maxQty}
                    onClick={() => setQuantity((q) => q + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 disabled:opacity-30"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </Card>

              {/* Método de pago */}
              <section>
                <h3 className="mb-2 text-sm font-bold text-neutral-700">
                  ¿Cómo quieres pagar?
                </h3>
                <div className="space-y-2">
                  {methods.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethod(m.id)}
                      className={`flex w-full items-center gap-3 rounded-2xl border-2 bg-white p-3 text-left transition-colors ${
                        method === m.id
                          ? 'border-brand-600'
                          : 'border-transparent ring-1 ring-neutral-900/5'
                      }`}
                    >
                      {m.icon}
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-neutral-800">
                          {m.label}
                        </span>
                        {m.note && (
                          <span className="block text-xs leading-snug text-neutral-500">
                            {m.note}
                          </span>
                        )}
                      </span>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                          method === m.id
                            ? 'border-brand-600 bg-brand-600'
                            : 'border-neutral-300'
                        }`}
                      >
                        {method === m.id && (
                          <Check size={12} className="text-white" />
                        )}
                      </span>
                    </button>
                  ))}
                </div>

                {/* ¿Con cuánto pagarás? (patrón PedidosYa/Rappi para el vuelto) */}
                <AnimatePresence>
                  {method === 'pickup' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-2 rounded-2xl bg-brand-50 p-3">
                        <p className="text-sm font-bold text-brand-800">
                          ¿Con cuánto pagarás?
                        </p>
                        <p className="mb-2 text-xs text-brand-700/70">
                          Así el local prepara tu vuelto y el recojo es más
                          rápido.
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => setCashWith('exact')}
                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                              cashWith === 'exact'
                                ? 'border-brand-600 bg-brand-600 text-white'
                                : 'border-brand-200 bg-white text-neutral-600'
                            }`}
                          >
                            Monto exacto
                          </button>
                          {cashOptions.map((amount) => (
                            <button
                              key={amount}
                              type="button"
                              onClick={() => setCashWith(amount)}
                              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                                cashWith === amount
                                  ? 'border-brand-600 bg-brand-600 text-white'
                                  : 'border-brand-200 bg-white text-neutral-600'
                              }`}
                            >
                              S/ {amount}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setCashWith('digital')}
                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                              cashWith === 'digital'
                                ? 'border-brand-600 bg-brand-600 text-white'
                                : 'border-brand-200 bg-white text-neutral-600'
                            }`}
                          >
                            Yape o tarjeta en el local
                          </button>
                        </div>
                        {typeof cashWith === 'number' && (
                          <p className="mt-2 text-xs font-semibold text-brand-800">
                            Tu vuelto será S/ {(cashWith - total).toFixed(2)}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>

              {/* Total */}
              <Card className="space-y-1">
                <div className="flex justify-between text-sm text-neutral-500">
                  <span>Precio original</span>
                  <span className="line-through">
                    S/ {totalOriginal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-brand-700">
                  <span className="font-semibold">Tu ahorro</span>
                  <span className="font-semibold">
                    − S/ {(totalOriginal - total).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-neutral-100 pt-2">
                  <span className="font-display font-extrabold">Total</span>
                  <span className="font-display text-lg font-extrabold text-brand-700">
                    S/ {total.toFixed(2)}
                  </span>
                </div>
              </Card>

              <Button
                fullWidth
                size="lg"
                disabled={stage === 'processing'}
                onClick={() => setStage('confirm')}
              >
                {stage === 'processing' ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    {method === 'pickup' ? 'Reservando...' : 'Procesando pago...'}
                  </>
                ) : method === 'pickup' ? (
                  `Reservar · pagas S/ ${total.toFixed(2)} al recoger`
                ) : (
                  `Pagar S/ ${total.toFixed(2)}`
                )}
              </Button>
              <p className="flex items-center justify-center gap-1 text-center text-xs text-neutral-400">
                <ShieldCheck size={13} />
                Pago simulado: prototipo académico sin transacciones reales.
              </p>

              {/* Confirmation sheet */}
              <BottomSheet
                open={stage === 'confirm'}
                onClose={() => setStage('form')}
                title="¿Confirmar pago?"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-2xl bg-neutral-50 p-3">
                    <img
                      src={bag.image}
                      alt={bag.title}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-neutral-900">
                        {quantity} × {bag.title}
                      </p>
                      <p className="truncate text-sm text-neutral-500">
                        {restaurant.name} · {restaurant.branch}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl bg-neutral-50 px-4 py-3">
                    <span className="text-sm text-neutral-600">Método de pago</span>
                    <span className="text-sm font-semibold text-neutral-900">
                      {methods.find((m) => m.id === method)?.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl bg-brand-50 px-4 py-3">
                    <span className="font-semibold text-brand-800">Total</span>
                    <span className="font-display text-xl font-extrabold text-brand-700">
                      S/ {total.toFixed(2)}
                    </span>
                  </div>

                  <Button fullWidth size="lg" onClick={processPayment}>
                    {method === 'pickup'
                      ? 'Confirmar reserva'
                      : `Confirmar pago · S/ ${total.toFixed(2)}`}
                  </Button>
                  <Button fullWidth variant="ghost" onClick={() => setStage('form')}>
                    Cancelar
                  </Button>
                </div>
              </BottomSheet>
            </div>
          </motion.div>
        ) : (
          order && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex min-h-full flex-col items-center px-6 pb-10 pt-10 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.1 }}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/30"
              >
                <Check size={32} strokeWidth={3} />
              </motion.div>
              <h1 className="mt-4 font-display text-2xl font-extrabold text-neutral-900">
                ¡Reserva confirmada!
              </h1>
              <p className="mt-1 max-w-xs text-sm text-neutral-500">
                Muestra este código QR en {restaurant.name} ·{' '}
                {restaurant.branch} para recoger tu bolsa.
              </p>

              <div className="mt-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-900/5">
                <QRCodeSVG value={`REFOOD|${order.id}`} size={168} />
                <p className="mt-3 font-display text-xl font-extrabold tracking-widest text-neutral-900">
                  {order.id}
                </p>
              </div>

              <div className="mt-4 space-y-1 text-sm text-neutral-600">
                <p className="flex items-center justify-center gap-1">
                  <Clock size={14} className="text-brand-600" />
                  Recojo hoy, {formatWindow(bag)}
                </p>
                {order.paymentMethod === 'pickup' ? (
                  <div className="flex flex-col items-center gap-1">
                    <Badge variant="warning">
                      Pago pendiente: S/ {order.total.toFixed(2)} al recoger
                    </Badge>
                    {order.cashAmount && (
                      <Badge variant="neutral">
                        Pagarás con S/ {order.cashAmount} · vuelto S/{' '}
                        {(order.cashAmount - order.total).toFixed(2)}
                      </Badge>
                    )}
                  </div>
                ) : (
                  <Badge variant="success">
                    Pagado con{' '}
                    {methods.find((m) => m.id === order.paymentMethod)?.label}
                  </Badge>
                )}
              </div>

              <div className="mt-5 w-full rounded-2xl bg-brand-50 p-3 text-sm text-brand-800">
                <span aria-hidden="true">🌱</span> Con esta reserva salvas{' '}
                <b>{(bag.kgFood * order.quantity).toFixed(1)} kg de comida</b>{' '}
                y evitas{' '}
                <b>{(bag.kgCo2 * order.quantity).toFixed(1)} kg de CO₂</b>.
                ¡Gracias por rescatar!
              </div>

              <div className="mt-auto w-full space-y-2 pt-6">
                <Button fullWidth size="lg" onClick={() => navigate('/pedidos')}>
                  Ver mis pedidos
                </Button>
                <Button
                  fullWidth
                  variant="ghost"
                  onClick={() => navigate('/', { replace: true })}
                >
                  Volver a explorar
                </Button>
              </div>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  )
}
