import { useEffect, useRef, useState } from 'react'
import {
  Banknote,
  CheckCircle2,
  Clock,
  CreditCard,
  Filter,
  ScanLine,
  TriangleAlert,
} from 'lucide-react'
import { restaurants } from '../../data/restaurants'
import { mockPendingOrders } from '../../data/mockOrders'
import { useCatalog } from '../../lib/catalog'
import { useActivity, paymentMethodLabels, type Order } from '../../store/activity'
import { useBusiness } from '../../store/business'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'ahora mismo'
  if (mins < 60) return `hace ${mins} min`
  const hrs = Math.floor(mins / 60)
  return `hace ${hrs} h`
}

function isSameCalendarDay(isoA: string, isoB: string): boolean {
  const a = new Date(isoA)
  const b = new Date(isoB)
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function isWithinDays(iso: string, days: number): boolean {
  return Date.now() - new Date(iso).getTime() <= days * 24 * 60 * 60 * 1000
}

// ─── Types ────────────────────────────────────────────────────────────────────

type ActiveTab = 'hoy' | 'historial'
type DateFilter = 'hoy' | 'semana' | 'mes' | 'todas'

type Phase =
  | 'idle'
  | 'scanning'
  | 'scan_success'
  | 'scan_error_connection'
  | 'scan_error_invalid'
  | 'manual_entry'
  | 'manual_success'
  | 'manual_error_wrong_order'
  | 'manual_error_invalid'
  | 'delivered'

type ManualErrorKind = 'wrong_order' | 'invalid' | null

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function ValidateScreen() {
  const account = useBusiness((s) => s.account)!
  const orders = useActivity((s) => s.orders)
  const markPickedUp = useActivity((s) => s.markPickedUp)
  const catalog = useCatalog()

  const branches = restaurants.filter((r) => r.group === account)
  const branchIds = new Set(branches.map((r) => r.id))

  // ── Tab state ──────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<ActiveTab>('hoy')

  // ── Mock order confirmation tracking (keyed by order ID → pickedUpAt ISO) ──
  const [confirmedMockTimes, setConfirmedMockTimes] = useState<Record<string, string>>({})
  const mockForBranch = mockPendingOrders.filter((o) => branchIds.has(o.restaurantId))

  // ── Historial filter state ─────────────────────────────────────────────────
  const [dateFilter, setDateFilter] = useState<DateFilter>('hoy')
  const [branchFilter, setBranchFilter] = useState<string>('todas')

  // ── Per-card state machine ─────────────────────────────────────────────────
  // Only ONE card can be active at a time.
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null)
  const [orderPhase, setOrderPhase] = useState<Phase>('idle')
  const [manualInput, setManualInput] = useState('')
  const [manualErrorKind, setManualErrorKind] = useState<ManualErrorKind>(null)
  const [wrongOrderCode, setWrongOrderCode] = useState<string | null>(null)

  // setTimeout ref for scan delay — cleared on unmount or order switch
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // ── Derived data ───────────────────────────────────────────────────────────

  const branchOrders = orders.filter((o) => branchIds.has(o.restaurantId))
  const todayIso = new Date().toISOString()

  // Confirmed mock orders promoted to picked_up status for display
  const confirmedMockOrders: Order[] = mockForBranch
    .filter((o) => confirmedMockTimes[o.id])
    .map((o) => ({ ...o, status: 'picked_up' as const, pickedUpAt: confirmedMockTimes[o.id] }))

  // Pending = real reserved + unconfirmed mocks
  const pending: Order[] = [
    ...branchOrders.filter((o) => o.status === 'reserved'),
    ...mockForBranch.filter((o) => !confirmedMockTimes[o.id]),
  ]

  const allDelivered: Order[] = [
    ...branchOrders.filter((o) => o.status === 'picked_up'),
    ...confirmedMockOrders,
  ]

  const filteredHistory = allDelivered
    .filter((o) => {
      const ref = o.pickedUpAt ?? o.createdAt
      if (dateFilter === 'hoy') return isSameCalendarDay(ref, todayIso)
      if (dateFilter === 'semana') return isWithinDays(ref, 7)
      if (dateFilter === 'mes') return isWithinDays(ref, 30)
      return true // 'todas'
    })
    .filter((o) => branchFilter === 'todas' || o.restaurantId === branchFilter)
    .slice()
    .sort((a, b) => {
      const ta = new Date(a.pickedUpAt ?? a.createdAt).getTime()
      const tb = new Date(b.pickedUpAt ?? b.createdAt).getTime()
      return tb - ta
    })

  // ── Cleanup timer on unmount ───────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current)
    }
  }, [])

  // ── Actions ────────────────────────────────────────────────────────────────

  /** Reset active card to idle, clear any pending scan timer. */
  const resetActiveCard = () => {
    if (scanTimerRef.current) {
      clearTimeout(scanTimerRef.current)
      scanTimerRef.current = null
    }
    setActiveOrderId(null)
    setOrderPhase('idle')
    setManualInput('')
    setManualErrorKind(null)
    setWrongOrderCode(null)
  }

  /** Activate a card, resetting the previous one first. */
  const activateCard = (orderId: string, phase: Phase) => {
    if (scanTimerRef.current) {
      clearTimeout(scanTimerRef.current)
      scanTimerRef.current = null
    }
    setActiveOrderId(orderId)
    setOrderPhase(phase)
    setManualInput('')
    setManualErrorKind(null)
    setWrongOrderCode(null)
  }

  /** Start QR scan flow for a given order. */
  const startScan = (order: Order) => {
    activateCard(order.id, 'scanning')
    scanTimerRef.current = setTimeout(() => {
      // Demo: always resolve to success for this order's own QR
      setOrderPhase('scan_success')
      scanTimerRef.current = null
    }, 1200)
  }

  /** Open manual code entry for a given order. */
  const startManualEntry = (order: Order) => {
    activateCard(order.id, 'manual_entry')
  }

  /** Validate manually entered code against a specific order. */
  const validateManualCode = (order: Order) => {
    const normalized = manualInput.trim().toUpperCase().replace('REFOOD|', '')
    if (!normalized) return

    // Check if code matches THIS order
    if (normalized === order.id) {
      setOrderPhase('manual_success')
      setManualErrorKind(null)
      return
    }

    // Check if code matches a different order in the system
    const allOrders: Order[] = [
      ...branchOrders,
      ...mockForBranch,
    ]
    const otherOrder = allOrders.find((o) => o.id === normalized)
    if (otherOrder) {
      setOrderPhase('manual_error_wrong_order')
      setManualErrorKind('wrong_order')
      setWrongOrderCode(normalized)
      return
    }

    // Not found anywhere
    setOrderPhase('manual_error_invalid')
    setManualErrorKind('invalid')
    setWrongOrderCode(null)
  }

  /** Confirm delivery for the active order. */
  const confirmDelivery = (orderId: string) => {
    const isMock = mockForBranch.some((o) => o.id === orderId)
    if (isMock) {
      setConfirmedMockTimes((prev) => ({ ...prev, [orderId]: new Date().toISOString() }))
    } else {
      markPickedUp(orderId)
    }
    setOrderPhase('delivered')
    // Auto-remove from pending list after 2s
    setTimeout(() => {
      resetActiveCard()
    }, 2000)
  }

  // ── Tab switch ─────────────────────────────────────────────────────────────

  const switchTab = (tab: ActiveTab) => {
    setActiveTab(tab)
    resetActiveCard()
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="mx-auto max-w-3xl space-y-6">

      {/* ── Page header ──────────────────────────────────────────────────── */}
      <header>
        <h1 className="font-display text-2xl font-extrabold text-neutral-900">
          Pedidos
        </h1>
        <p className="text-sm text-neutral-500">
          {pending.length === 0
            ? 'No hay reservas pendientes ahora mismo.'
            : `${pending.length} ${pending.length === 1 ? 'reserva pendiente' : 'reservas pendientes'} de recojo`}
        </p>
      </header>

      {/* ── Tab segmented control ─────────────────────────────────────────── */}
      <div
        role="tablist"
        aria-label="Vistas de pedidos"
        className="flex gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'hoy'}
          aria-controls="tab-panel-hoy"
          id="tab-hoy"
          onClick={() => switchTab('hoy')}
          className={`rounded-full border px-5 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-brand-300 ${
            activeTab === 'hoy'
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-neutral-200 bg-white text-neutral-500 hover:border-neutral-300'
          }`}
        >
          Hoy
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'historial'}
          aria-controls="tab-panel-historial"
          id="tab-historial"
          onClick={() => switchTab('historial')}
          className={`rounded-full border px-5 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-brand-300 ${
            activeTab === 'historial'
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-neutral-200 bg-white text-neutral-500 hover:border-neutral-300'
          }`}
        >
          Historial
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          TAB: HOY
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'hoy' && (
        <div
          id="tab-panel-hoy"
          role="tabpanel"
          aria-labelledby="tab-hoy"
          className="space-y-3"
        >
          {/* ── Section label ──────────────────────────────────────────────── */}
          <h2 className="font-display text-sm font-extrabold uppercase tracking-wide text-neutral-500">
            Pendientes de recojo ({pending.length})
          </h2>

          {/* ── Empty state ────────────────────────────────────────────────── */}
          {pending.length === 0 && (
            <Card className="py-10 text-center">
              <p className="text-sm text-neutral-400">
                No hay reservas pendientes ahora mismo.
              </p>
              <p className="mt-1 text-xs text-neutral-400">
                Las nuevas reservas aparecerán aquí automáticamente.
              </p>
            </Card>
          )}

          {/* ── Pending order cards ────────────────────────────────────────── */}
          {pending.length > 0 && (
            <div className="space-y-3" role="list">
              {pending.map((o) => {
                const bag = catalog.find((b) => b.id === o.bagId)
                const r = restaurants.find((x) => x.id === o.restaurantId)
                const isActive = activeOrderId === o.id
                const phase: Phase = isActive ? orderPhase : 'idle'

                return (
                  <PendingOrderCard
                    key={o.id}
                    order={o}
                    bag={bag}
                    restaurant={r}
                    phase={phase}
                    manualInput={manualInput}
                    manualErrorKind={manualErrorKind}
                    wrongOrderCode={wrongOrderCode}
                    onScanQR={() => startScan(o)}
                    onManualEntry={() => startManualEntry(o)}
                    onManualInputChange={setManualInput}
                    onManualValidate={() => validateManualCode(o)}
                    onManualCancel={resetActiveCard}
                    onRetry={() => startScan(o)}
                    onDismissError={resetActiveCard}
                    onConfirmDelivery={() => confirmDelivery(o.id)}
                  />
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB: HISTORIAL
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'historial' && (
        <div
          id="tab-panel-historial"
          role="tabpanel"
          aria-labelledby="tab-historial"
          className="space-y-4"
        >
          {/* ── Filters ─────────────────────────────────────────────────── */}
          <section aria-label="Filtros de historial">
            <Card className="space-y-3">
              <div className="flex items-center gap-2">
                <Filter size={15} aria-hidden="true" className="text-neutral-400" />
                <p className="text-sm font-semibold text-neutral-700">Filtrar</p>
              </div>

              {/* Date range filter */}
              <fieldset>
                <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-400">
                  Período
                </legend>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Período">
                  {(
                    [
                      { value: 'hoy', label: 'Hoy' },
                      { value: 'semana', label: 'Esta semana' },
                      { value: 'mes', label: 'Este mes' },
                      { value: 'todas', label: 'Todas' },
                    ] as { value: DateFilter; label: string }[]
                  ).map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setDateFilter(value)}
                      aria-pressed={dateFilter === value}
                      className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-brand-300 ${
                        dateFilter === value
                          ? 'border-brand-600 bg-brand-600 text-white'
                          : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* Branch filter */}
              {branches.length > 1 && (
                <div>
                  <label
                    htmlFor="branch-filter"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-400"
                  >
                    Local
                  </label>
                  <select
                    id="branch-filter"
                    value={branchFilter}
                    onChange={(e) => setBranchFilter(e.target.value)}
                    className="h-10 w-full rounded-2xl border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none transition-shadow focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
                  >
                    <option value="todas">Todos los locales</option>
                    {branches.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} · {r.branch}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </Card>
          </section>

          {/* ── Filtered results ─────────────────────────────────────────── */}
          <section aria-label="Historial de entregas">
            <h2 className="mb-2 font-display text-sm font-extrabold uppercase tracking-wide text-neutral-500">
              Entregadas ({filteredHistory.length})
            </h2>

            {filteredHistory.length === 0 ? (
              <Card className="py-10 text-center">
                <p className="text-sm text-neutral-400">
                  No hay entregas para los filtros seleccionados.
                </p>
                <p className="mt-1 text-xs text-neutral-400">
                  Prueba cambiando el período o el local.
                </p>
              </Card>
            ) : (
              <div className="space-y-2" role="list">
                {filteredHistory.map((o) => {
                  const bag = catalog.find((b) => b.id === o.bagId)
                  const r = restaurants.find((x) => x.id === o.restaurantId)
                  return (
                    <div
                      key={o.id}
                      role="listitem"
                      className="rounded-2xl border border-neutral-200 bg-white p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-display font-extrabold text-neutral-900">
                            {o.id}
                          </p>
                          <p className="truncate text-sm text-neutral-600">
                            {bag?.title ?? 'Bolsa'}
                          </p>
                          <p className="text-xs text-neutral-400">
                            {r ? `${r.name} · ${r.branch}` : ''}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <Badge variant="neutral">Entregado</Badge>
                          <p className="mt-1 text-xs text-neutral-500">
                            S/ {o.total.toFixed(2)}
                          </p>
                          <p className="mt-0.5 flex items-center justify-end gap-1 text-xs text-neutral-400">
                            <CreditCard size={11} aria-hidden="true" />
                            {paymentMethodLabels[o.paymentMethod]}
                          </p>
                          {o.pickedUpAt && (
                            <p className="mt-0.5 flex items-center justify-end gap-1 text-xs text-neutral-400">
                              <Clock size={11} aria-hidden="true" />
                              {new Intl.DateTimeFormat('es-PE', {
                                day: 'numeric',
                                month: 'short',
                                hour: 'numeric',
                                minute: '2-digit',
                              }).format(new Date(o.pickedUpAt))}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

// ─── PendingOrderCard ─────────────────────────────────────────────────────────

interface PendingOrderCardProps {
  order: Order
  bag: { image: string; title: string } | undefined
  restaurant: { name: string; branch: string } | undefined
  phase: Phase
  manualInput: string
  manualErrorKind: ManualErrorKind
  wrongOrderCode: string | null
  onScanQR: () => void
  onManualEntry: () => void
  onManualInputChange: (value: string) => void
  onManualValidate: () => void
  onManualCancel: () => void
  onRetry: () => void
  onDismissError: () => void
  onConfirmDelivery: () => void
}

function PendingOrderCard({
  order,
  bag,
  restaurant,
  phase,
  manualInput,
  manualErrorKind,
  wrongOrderCode,
  onScanQR,
  onManualEntry,
  onManualInputChange,
  onManualValidate,
  onManualCancel,
  onRetry,
  onDismissError,
  onConfirmDelivery,
}: PendingOrderCardProps) {
  const isActive = phase !== 'idle'

  return (
    <div role="listitem">
      <Card
        className={`transition-all ${
          isActive
            ? 'ring-2 ring-brand-300'
            : ''
        }`}
      >
        {/* ── Info row + action buttons (idle state) ─────────────────────── */}
        <div className="flex items-start gap-3">
          {/* Left: order info */}
          <div className="min-w-0 flex-1">
            <p className="font-display font-extrabold text-neutral-900">
              {order.id}
            </p>
            <p className="truncate text-sm text-neutral-600">
              {bag?.title ?? 'Bolsa'}
            </p>
            <p className="text-xs text-neutral-400">
              {restaurant ? `${restaurant.name} · ${restaurant.branch}` : ''}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <Badge variant="success">Pendiente</Badge>
              <span className="flex items-center gap-1 text-xs text-neutral-400">
                <Clock size={11} aria-hidden="true" />
                {relativeTime(order.createdAt)}
              </span>
              <span className="flex items-center gap-1 text-xs text-neutral-500">
                <CreditCard size={11} aria-hidden="true" />
                {paymentMethodLabels[order.paymentMethod]}
              </span>
            </div>
          </div>

          {/* Right: action buttons — only shown in idle phase */}
          {phase === 'idle' && (
            <div className="flex shrink-0 flex-col gap-2">
              <Button
                size="sm"
                variant="primary"
                onClick={onScanQR}
                aria-label={`Escanear QR del pedido ${order.id}`}
              >
                <ScanLine size={14} aria-hidden="true" />
                Escanear QR
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onManualEntry}
                aria-label={`Ingresar código manualmente para el pedido ${order.id}`}
              >
                Ingresar código
              </Button>
            </div>
          )}
        </div>

        {/* ── Phase-specific expansion ────────────────────────────────────── */}

        {/* Scanning */}
        {phase === 'scanning' && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4"
          >
            <ScanLine
              size={22}
              aria-hidden="true"
              className="shrink-0 animate-pulse text-brand-600"
            />
            <div>
              <p className="font-semibold text-brand-800">Escaneando...</p>
              <p className="text-sm text-brand-700/80">Conectando con el escáner...</p>
            </div>
          </div>
        )}

        {/* Scan / manual success */}
        {(phase === 'scan_success' || phase === 'manual_success') && bag && restaurant && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 space-y-4"
          >
            {/* Success badge */}
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-100 bg-emerald-50 p-3">
              <CheckCircle2 size={18} aria-hidden="true" className="shrink-0 text-emerald-600" />
              <p className="font-semibold text-emerald-800">Código correcto</p>
            </div>

            {/* Order details */}
            <div className="flex gap-3">
              <img
                src={bag.image}
                alt={bag.title}
                className="h-14 w-14 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 text-sm">
                <p className="font-bold text-neutral-900">
                  {order.quantity} × {bag.title}
                </p>
                <p className="truncate text-neutral-500">
                  {restaurant.name} · {restaurant.branch}
                </p>
              </div>
            </div>

            {/* Payment info */}
            {order.paymentMethod === 'pickup' ? (
              <div className="rounded-2xl bg-amber-50 p-3">
                <p className="flex items-center gap-1.5 font-bold text-amber-800">
                  <Banknote size={16} aria-hidden="true" />
                  Cobrar S/{order.total.toFixed(2)} al entregar
                </p>
                {order.cashAmount && (
                  <p className="mt-0.5 text-sm text-amber-700/80">
                    El cliente pagará con S/ {order.cashAmount}: prepara S/{' '}
                    {(order.cashAmount - order.total).toFixed(2)} de vuelto.
                  </p>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <CreditCard size={15} aria-hidden="true" className="text-brand-600" />
                <Badge variant="success">
                  Pagado con {paymentMethodLabels[order.paymentMethod]}
                </Badge>
              </div>
            )}

            {/* Confirm delivery button */}
            <Button
              fullWidth
              size="lg"
              onClick={onConfirmDelivery}
              aria-label={`Confirmar entrega del pedido ${order.id}`}
            >
              <CheckCircle2 size={18} aria-hidden="true" />
              Confirmar entrega
            </Button>
          </div>
        )}

        {/* Delivered */}
        {phase === 'delivered' && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-800"
          >
            <CheckCircle2 size={22} aria-hidden="true" className="shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold">¡Entregado!</p>
              <p className="text-sm text-emerald-700/80">Bolsa rescatada correctamente.</p>
            </div>
          </div>
        )}

        {/* Scan error — connection */}
        {phase === 'scan_error_connection' && (
          <div
            role="alert"
            className="mt-4 space-y-3 rounded-2xl border border-red-100 bg-red-50 p-4"
          >
            <div className="flex items-start gap-3">
              <TriangleAlert size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-red-600" />
              <div className="min-w-0">
                <p className="font-bold text-red-700">Error de conexión</p>
                <p className="text-sm text-red-600/80">
                  Error de conexión con el escáner. Comprueba la conexión e inténtalo de nuevo.
                </p>
              </div>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={onRetry}
              aria-label="Reintentar escaneo QR"
            >
              Reintentar
            </Button>
          </div>
        )}

        {/* Scan error — invalid QR */}
        {phase === 'scan_error_invalid' && (
          <div
            role="alert"
            className="mt-4 space-y-3 rounded-2xl border border-red-100 bg-red-50 p-4"
          >
            <div className="flex items-start gap-3">
              <TriangleAlert size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-red-600" />
              <div className="min-w-0">
                <p className="font-bold text-red-700">Código incorrecto o vencido</p>
                <p className="text-sm text-red-600/80">
                  El QR no corresponde a una reserva activa de este local.
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onDismissError}
              aria-label="Cerrar mensaje de error"
            >
              Cerrar
            </Button>
          </div>
        )}

        {/* Manual entry */}
        {phase === 'manual_entry' && (
          <div className="mt-4 space-y-3">
            <Input
              label="Código del cliente"
              placeholder="RF-XXXXX"
              value={manualInput}
              autoFocus
              onChange={(e) => onManualInputChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && manualInput.trim()) onManualValidate()
                if (e.key === 'Escape') onManualCancel()
              }}
              aria-label="Código de recojo del cliente"
            />
            <div className="flex items-center gap-3">
              <Button
                onClick={onManualValidate}
                disabled={!manualInput.trim()}
                aria-label="Validar el código introducido"
              >
                Validar
              </Button>
              <button
                type="button"
                onClick={onManualCancel}
                className="text-sm text-neutral-500 underline underline-offset-2 hover:text-neutral-700 focus:outline-none focus:ring-2 focus:ring-brand-300 rounded"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Manual error — code belongs to a different order */}
        {(phase === 'manual_error_wrong_order' || phase === 'manual_error_invalid') && (
          <div className="mt-4 space-y-3">
            {/* Re-show input so staff can correct it */}
            <Input
              label="Código del cliente"
              placeholder="RF-XXXXX"
              value={manualInput}
              autoFocus
              onChange={(e) => onManualInputChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && manualInput.trim()) onManualValidate()
                if (e.key === 'Escape') onManualCancel()
              }}
              aria-label="Código de recojo del cliente"
            />
            <div
              role="alert"
              className={`flex items-start gap-3 rounded-2xl border p-3 ${
                manualErrorKind === 'wrong_order'
                  ? 'border-amber-200 bg-amber-50'
                  : 'border-red-100 bg-red-50'
              }`}
            >
              <TriangleAlert
                size={16}
                aria-hidden="true"
                className={`mt-0.5 shrink-0 ${
                  manualErrorKind === 'wrong_order' ? 'text-amber-600' : 'text-red-600'
                }`}
              />
              <p
                className={`text-sm ${
                  manualErrorKind === 'wrong_order'
                    ? 'text-amber-800'
                    : 'text-red-700'
                }`}
              >
                {manualErrorKind === 'wrong_order'
                  ? 'El QR pertenece a otro pedido. Verifica que estés escaneando el código correcto.'
                  : 'Código inválido o de otro local.'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={onManualValidate}
                disabled={!manualInput.trim()}
                aria-label="Validar el código introducido"
              >
                Validar
              </Button>
              <button
                type="button"
                onClick={onManualCancel}
                className="text-sm text-neutral-500 underline underline-offset-2 hover:text-neutral-700 focus:outline-none focus:ring-2 focus:ring-brand-300 rounded"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
