import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import {
  Camera,
  CheckCircle2,
  Clock,
  MapPin,
  ScanLine,
  Star,
  Undo2,
} from 'lucide-react'
import { useCatalog } from '../../lib/catalog'
import { restaurants } from '../../data/restaurants'
import { formatWindow } from '../../lib/pickup'
import { useActivity, paymentMethodLabels } from '../../store/activity'
import ScreenHeader from '../../components/ui/ScreenHeader'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import BottomSheet from '../../components/ui/BottomSheet'

type Tab = 'ticket' | 'detalle' | 'resena'

export default function OrderDetailScreen() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const order = useActivity((s) => s.orders.find((o) => o.id === orderId))
  const markPickedUp = useActivity((s) => s.markPickedUp)
  const cancelOrder = useActivity((s) => s.cancelOrder)
  const addReview = useActivity((s) => s.addReview)
  const skipReview = useActivity((s) => s.skipReview)
  const addComplaint = useActivity((s) => s.addComplaint)
  const catalog = useCatalog()

  const [activeTab, setActiveTab] = useState<Tab>('ticket')
  const [reviewReopened, setReviewReopened] = useState(false)
  const [reviewEditing, setReviewEditing] = useState(false)
  const [rating, setRating] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [cancelOpen, setCancelOpen] = useState(false)
  const [complaintOpen, setComplaintOpen] = useState(false)
  const [complaintText, setComplaintText] = useState('')
  const [photoName, setPhotoName] = useState<string | undefined>()
  const [photoPreview, setPhotoPreview] = useState<string | undefined>()
  const [pendingComplaint, setPendingComplaint] = useState<{
    text: string
    photoName?: string
  } | null>(null)
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => () => { if (undoTimer.current) clearTimeout(undoTimer.current) }, [])

  if (!order) {
    return (
      <div className="p-8 text-center text-sm text-neutral-500">
        Pedido no encontrado.
      </div>
    )
  }

  const bag = catalog.find((b) => b.id === order.bagId)!
  const restaurant = restaurants.find((r) => r.id === order.restaurantId)!
  const active = order.status === 'reserved'

  const submitComplaint = (text: string, photo?: string) => {
    setPendingComplaint({ text, photoName: photo })
    setComplaintOpen(false)
    setComplaintText('')
    setPhotoName(undefined)
    setPhotoPreview(undefined)
    if (undoTimer.current) clearTimeout(undoTimer.current)
    undoTimer.current = setTimeout(() => {
      addComplaint(order.id, text, photo)
      setPendingComplaint(null)
    }, 5000)
  }

  const undoComplaint = () => {
    if (undoTimer.current) clearTimeout(undoTimer.current)
    setPendingComplaint(null)
  }

  const needsReview = !active && !order.review && !order.reviewSkipped

  const tabs: { id: Tab; label: string }[] = [
    { id: 'ticket', label: 'Recojo' },
    { id: 'detalle', label: 'Detalle' },
    { id: 'resena', label: 'Reseña' },
  ]

  return (
    <div className="pb-24">
      <ScreenHeader title={`Pedido ${order.id}`} back />

      {/* Tab bar */}
      <div className="flex border-b border-neutral-100 bg-white">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`relative flex flex-1 items-center justify-center gap-1.5 py-3 text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? 'text-brand-700'
                : 'text-neutral-400 hover:text-neutral-600'
            }`}
          >
            {tab.label}
            {tab.id === 'resena' && needsReview && (
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            )}
            {activeTab === tab.id && (
              <motion.span
                layoutId="tab-indicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-brand-600"
              />
            )}
          </button>
        ))}
      </div>

      <div className="space-y-4 p-5 pt-3">
        {/* ── Tab: Recojo ── */}
        {activeTab === 'ticket' && (
          <>
            {active ? (
              <Card className="flex flex-col items-center text-center">
                <p className="text-sm font-semibold text-neutral-600">
                  Muestra este código al recoger
                </p>
                <div className="my-3">
                  <QRCodeSVG value={`REFOOD|${order.id}`} size={160} />
                </div>
                <p className="font-display text-lg font-extrabold tracking-widest">
                  {order.id}
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                  {order.paymentMethod === 'pickup' ? (
                    <>
                      <Badge variant="warning">
                        Pago pendiente: S/ {order.total.toFixed(2)}
                      </Badge>
                      {order.cashAmount && (
                        <Badge variant="neutral">
                          Pagarás con S/ {order.cashAmount} · vuelto S/{' '}
                          {(order.cashAmount - order.total).toFixed(2)}
                        </Badge>
                      )}
                    </>
                  ) : (
                    <Badge variant="success">
                      Pagado con {paymentMethodLabels[order.paymentMethod]}
                    </Badge>
                  )}
                </div>
              </Card>
            ) : (
              <Card className="flex items-center gap-3 bg-brand-50">
                <CheckCircle2 size={28} className="shrink-0 text-brand-600" />
                <div>
                  <p className="font-display font-extrabold text-brand-800">
                    Bolsa recogida
                  </p>
                  <p className="text-xs text-brand-700/70">
                    {order.pickedUpAt &&
                      new Intl.DateTimeFormat('es-PE', {
                        day: 'numeric',
                        month: 'long',
                        hour: 'numeric',
                        minute: '2-digit',
                      }).format(new Date(order.pickedUpAt))}{' '}
                    · Pagado con {paymentMethodLabels[order.paymentMethod]}
                  </p>
                </div>
              </Card>
            )}

            {active && (
              <>
                <Button
                  fullWidth
                  variant="secondary"
                  onClick={() => markPickedUp(order.id)}
                >
                  <ScanLine size={18} />
                  Simular escaneo del QR en el local
                </Button>
                <Button
                  fullWidth
                  variant="outline"
                  onClick={() => setCancelOpen(true)}
                >
                  Cancelar reserva
                </Button>
              </>
            )}

            {!active && needsReview && (
              <button
                type="button"
                onClick={() => setActiveTab('resena')}
                className="w-full rounded-2xl bg-brand-50 py-3 text-center text-sm font-semibold text-brand-700"
              >
                ¿Qué te pareció tu bolsa? Dejar reseña →
              </button>
            )}
          </>
        )}

        {/* ── Tab: Detalle ── */}
        {activeTab === 'detalle' && (
          <Card className="space-y-1.5">
            <h2 className="font-display font-extrabold">
              {order.quantity} × {bag.title}
            </h2>
            <p className="flex items-center gap-1 text-sm text-neutral-500">
              <MapPin size={13} className="shrink-0 text-brand-600" />
              {restaurant.name} · {restaurant.branch} — {restaurant.address}
            </p>
            <p className="flex items-center gap-1 text-sm text-neutral-500">
              <Clock size={13} className="shrink-0 text-brand-600" />
              Ventana de recojo: {formatWindow(bag)}
            </p>
            <p className="border-t border-neutral-100 pt-2 text-right font-display font-extrabold text-brand-700">
              Total S/ {order.total.toFixed(2)}
            </p>
          </Card>
        )}

        {/* ── Tab: Reseña ── */}
        {activeTab === 'resena' && (
          <>
            {active && (
              <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-neutral-400">
                <span aria-hidden="true" className="text-3xl">🛍️</span>
                Recoge tu bolsa para poder dejar una reseña.
              </div>
            )}

            {/* Review form / display */}
            {!active && !order.review && order.reviewSkipped && !reviewReopened && (
              <button
                type="button"
                onClick={() => setReviewReopened(true)}
                className="w-full text-center text-sm font-semibold text-neutral-400 underline-offset-2 hover:underline"
              >
                ¿Cambiaste de opinión? Escribe tu reseña
              </button>
            )}
            {!active && !order.review && (!order.reviewSkipped || reviewReopened) && (
              <Card className="space-y-3">
                <h3 className="font-display font-extrabold">
                  ¿Qué te pareció tu bolsa?
                </h3>
                <div
                  role="group"
                  aria-label="Calificación"
                  className="flex justify-center gap-1.5"
                >
                  {[1, 2, 3, 4, 5].map((i) => (
                    <motion.button
                      key={i}
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => setRating(i)}
                      aria-label={`${i} ${i === 1 ? 'estrella' : 'estrellas'}`}
                      aria-pressed={i <= rating}
                    >
                      <Star
                        size={30}
                        aria-hidden
                        className={
                          i <= rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-neutral-200 text-neutral-200'
                        }
                      />
                    </motion.button>
                  ))}
                </div>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Cuéntales a otros usuarios qué trajo tu bolsa y cómo fue el recojo..."
                  rows={3}
                  className="w-full resize-none rounded-2xl border border-neutral-200 bg-white p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
                />
                <Button
                  fullWidth
                  disabled={rating === 0}
                  onClick={() => addReview(order.id, rating, reviewText.trim())}
                >
                  Publicar reseña
                </Button>
                <Button
                  fullWidth
                  variant="ghost"
                  onClick={() => {
                    skipReview(order.id)
                    setReviewReopened(false)
                  }}
                >
                  Ahora no
                </Button>
              </Card>
            )}

            {!active && order.review && !reviewEditing && (
              <Card className="space-y-1.5 bg-brand-50">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1 text-sm font-bold text-brand-800">
                    <CheckCircle2 size={15} /> Tu reseña fue publicada
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setRating(order.review!.rating)
                      setReviewText(order.review!.text || '')
                      setReviewEditing(true)
                    }}
                    className="text-xs font-semibold text-brand-700 underline-offset-2 hover:underline"
                  >
                    Editar
                  </button>
                </div>
                <span
                  className="inline-flex gap-0.5"
                  aria-label={`${order.review!.rating} de 5 estrellas`}
                >
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      size={14}
                      aria-hidden
                      className={
                        i <= order.review!.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-neutral-200 text-neutral-200'
                      }
                    />
                  ))}
                </span>
                {order.review.text && (
                  <p className="text-sm text-neutral-600">{order.review.text}</p>
                )}
              </Card>
            )}

            {!active && order.review && reviewEditing && (
              <Card className="space-y-3">
                <h3 className="font-display font-extrabold">Editar tu reseña</h3>
                <div
                  role="group"
                  aria-label="Calificación"
                  className="flex justify-center gap-1.5"
                >
                  {[1, 2, 3, 4, 5].map((i) => (
                    <motion.button
                      key={i}
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => setRating(i)}
                      aria-label={`${i} ${i === 1 ? 'estrella' : 'estrellas'}`}
                      aria-pressed={i <= rating}
                    >
                      <Star
                        size={30}
                        aria-hidden
                        className={
                          i <= rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-neutral-200 text-neutral-200'
                        }
                      />
                    </motion.button>
                  ))}
                </div>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Cuéntales a otros usuarios qué trajo tu bolsa y cómo fue el recojo..."
                  rows={3}
                  className="w-full resize-none rounded-2xl border border-neutral-200 bg-white p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
                />
                <Button
                  fullWidth
                  disabled={rating === 0}
                  onClick={() => {
                    addReview(order.id, rating, reviewText.trim())
                    setReviewEditing(false)
                  }}
                >
                  Actualizar reseña
                </Button>
                <Button
                  fullWidth
                  variant="ghost"
                  onClick={() => setReviewEditing(false)}
                >
                  Cancelar
                </Button>
              </Card>
            )}

            {/* Complaint section */}
            {!active && (
              order.complaint ? (
                <Card className="space-y-1 border border-red-100 bg-red-50">
                  <p className="text-sm font-bold text-red-700">
                    Reclamo enviado al local
                  </p>
                  <p className="text-sm text-red-600/80">{order.complaint.text}</p>
                  {order.complaint.photoName && (
                    <p className="flex items-center gap-1 text-xs text-red-500">
                      <Camera size={12} /> {order.complaint.photoName}
                    </p>
                  )}
                  {order.complaintReply ? (
                    <div className="mt-1 rounded-2xl bg-white p-3">
                      <p className="text-xs font-bold text-neutral-700">
                        Respuesta de {restaurant.name}
                      </p>
                      <p className="mt-0.5 text-sm text-neutral-600">
                        {order.complaintReply.text}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-red-400">
                      El administrador de {restaurant.name} recibió una alerta y
                      te responderá pronto.
                    </p>
                  )}
                </Card>
              ) : pendingComplaint ? (
                <Card className="space-y-1 border border-amber-100 bg-amber-50">
                  <p className="text-sm font-bold text-amber-800">
                    Reclamo pendiente de envío
                  </p>
                  <p className="text-sm text-amber-700/80">{pendingComplaint.text}</p>
                  {pendingComplaint.photoName && (
                    <p className="flex items-center gap-1 text-xs text-amber-600">
                      <Camera size={12} /> {pendingComplaint.photoName}
                    </p>
                  )}
                </Card>
              ) : (
                <button
                  type="button"
                  onClick={() => setComplaintOpen(true)}
                  className="w-full text-center text-sm font-semibold text-neutral-400 underline-offset-2 hover:underline"
                >
                  ¿Tuviste un problema con tu bolsa? Envía un reclamo
                </button>
              )
            )}
          </>
        )}
      </div>

      {/* Undo snackbar */}
      <AnimatePresence>
        {pendingComplaint && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', damping: 24, stiffness: 300 }}
            className="fixed bottom-20 left-4 right-4 z-50 flex items-center justify-between rounded-2xl bg-neutral-900 px-4 py-3 shadow-xl"
          >
            <span className="text-sm text-white">Reclamo enviado al local</span>
            <button
              type="button"
              onClick={undoComplaint}
              className="flex items-center gap-1.5 text-sm font-bold text-brand-300"
            >
              <Undo2 size={15} /> Deshacer
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sheet: cancelación */}
      <BottomSheet
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="¿Cancelar esta reserva?"
      >
        <div className="space-y-3">
          <p className="text-sm text-neutral-500">
            Se eliminará tu reserva y el código QR dejará de ser válido. Esta
            acción no se puede deshacer.
          </p>
          {order.paymentMethod !== 'pickup' && (
            <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
              En este prototipo el reembolso es automático. En producción, el
              reembolso puede tardar 3–5 días hábiles.
            </p>
          )}
          <Button
            fullWidth
            variant="danger"
            onClick={() => {
              cancelOrder(order.id)
              navigate('/pedidos', { replace: true })
            }}
          >
            Sí, cancelar reserva
          </Button>
          <Button fullWidth variant="ghost" onClick={() => setCancelOpen(false)}>
            No, mantener reserva
          </Button>
        </div>
      </BottomSheet>

      {/* Sheet: reclamo */}
      <BottomSheet
        open={complaintOpen}
        onClose={() => setComplaintOpen(false)}
        title="Enviar reclamo"
      >
        <div className="space-y-3">
          <p className="text-sm text-neutral-500">
            Describe el problema y adjunta una foto. El local recibirá una
            alerta urgente para resolverlo (reembolso o aclaración).
          </p>
          <textarea
            value={complaintText}
            onChange={(e) => setComplaintText(e.target.value)}
            placeholder="Ej.: la bolsa llegó incompleta, un producto estaba en mal estado..."
            rows={3}
            className="w-full resize-none rounded-2xl border border-neutral-200 bg-white p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) {
                setPhotoName(file.name)
                setPhotoPreview(URL.createObjectURL(file))
              }
            }}
          />
          {photoPreview ? (
            <div className="flex items-center gap-3">
              <img
                src={photoPreview}
                alt="Foto adjunta"
                className="h-16 w-16 rounded-2xl object-cover"
              />
              <p className="min-w-0 flex-1 truncate text-xs text-neutral-500">
                {photoName}
              </p>
            </div>
          ) : (
            <Button
              variant="outline"
              fullWidth
              onClick={() => fileRef.current?.click()}
            >
              <Camera size={18} /> Adjuntar foto
            </Button>
          )}
          <Button
            fullWidth
            variant="danger"
            disabled={complaintText.trim().length < 5}
            onClick={() => submitComplaint(complaintText.trim(), photoName)}
          >
            Enviar reclamo al local
          </Button>
        </div>
      </BottomSheet>
    </div>
  )
}
