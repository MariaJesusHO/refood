import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Check,
  ChevronRight,
  HelpCircle,
  Leaf,
  LogOut,
  Mail,
  Pencil,
  Smartphone,
  UtensilsCrossed,
} from 'lucide-react'
import { usePrefs } from '../../store/prefs'
import { useActivity } from '../../store/activity'
import { computeImpact } from '../../lib/impact'
import { computeGamification } from '../../lib/gamification'
import { useCatalog } from '../../lib/catalog'
import { allergenLabels, dietTagLabels } from '../../data/bags'
import ScreenHeader from '../../components/ui/ScreenHeader'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { useSession } from '../../store/session'

const methodLabels = {
  email: 'Correo electrónico',
  phone: 'Teléfono',
  google: 'Google',
  apple: 'Apple',
} as const

export default function ProfileScreen() {
  const user = useSession((s) => s.user)
  const logout = useSession((s) => s.logout)
  const updateName = useSession((s) => s.updateName)
  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const { diet, allergensToAvoid } = usePrefs()
  const orders = useActivity((s) => s.orders)
  const catalog = useCatalog()
  const navigate = useNavigate()

  const pickedUp = orders.filter((o) => o.status === 'picked_up')
  const pending = orders.filter((o) => o.status === 'reserved')
  const impact = computeImpact(pickedUp, catalog)
  const pendingImpact = computeImpact(pending, catalog)
  const game = computeGamification(orders, catalog)

  if (!user) return null

  const prefsSummary =
    [...diet.map((d) => dietTagLabels[d]), ...allergensToAvoid.map((a) => `sin ${allergenLabels[a].toLowerCase()}`)]
      .slice(0, 3)
      .join(' · ') || 'Sin configurar'

  return (
    <div>
      <ScreenHeader title="Perfil" />
      <div className="space-y-4 p-5 pt-2">
        <Card className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-100 font-display text-xl font-extrabold text-brand-700">
            {user.name
              .split(' ')
              .slice(0, 2)
              .map((p) => p[0])
              .join('')
              .toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            {editingName ? (
              <div className="flex items-center gap-2">
                <input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && nameDraft.trim().length >= 2) {
                      updateName(nameDraft.trim())
                      setEditingName(false)
                    }
                  }}
                  autoFocus
                  className="h-9 min-w-0 flex-1 rounded-xl border border-brand-300 bg-white px-2.5 font-display text-lg font-extrabold outline-none focus:ring-2 focus:ring-brand-200"
                />
                <button
                  type="button"
                  aria-label="Guardar nombre"
                  disabled={nameDraft.trim().length < 2}
                  onClick={() => {
                    updateName(nameDraft.trim())
                    setEditingName(false)
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white disabled:opacity-30"
                >
                  <Check size={16} />
                </button>
              </div>
            ) : (
              <h2 className="flex items-center gap-1.5 font-display text-lg font-extrabold">
                <span className="truncate">{user.name}</span>
                <button
                  type="button"
                  aria-label="Editar nombre"
                  onClick={() => {
                    setNameDraft(user.name)
                    setEditingName(true)
                  }}
                  className="shrink-0 rounded-full p-1.5 text-neutral-400 active:bg-neutral-100"
                >
                  <Pencil size={14} />
                </button>
              </h2>
            )}
            <p className="flex items-center gap-1 truncate text-sm text-neutral-500">
              {user.method === 'phone' ? (
                <Smartphone size={14} />
              ) : (
                <Mail size={14} />
              )}
              {user.contact}
            </p>
            <Badge variant="neutral" className="mt-1">
              Ingresó con {methodLabels[user.method]}
            </Badge>
          </div>
        </Card>

        {/* Tu impacto (US2) */}
        <div className="rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white shadow-lg shadow-brand-600/20">
          <div className="flex items-center gap-2">
            <Leaf size={18} />
            <h2 className="font-display text-lg font-extrabold">Tu impacto</h2>
          </div>
          {impact.bagsCount === 0 ? (
            <p className="mt-2 text-sm text-brand-100">
              Recoge tu primera bolsa y aquí verás la comida, el CO₂ y el
              dinero que estás salvando. <span aria-hidden="true">🌱</span>
            </p>
          ) : (
            <>
              <p className="mt-1 text-sm text-brand-100">
                {impact.bagsCount}{' '}
                {impact.bagsCount === 1 ? 'bolsa rescatada' : 'bolsas rescatadas'}{' '}
                hasta hoy
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl bg-white/10 p-3">
                  <p role="img" aria-label="Comida salvada" className="text-xl">🥗</p>
                  <p className="font-display text-lg font-extrabold">
                    {impact.kgFood.toFixed(1)} kg
                  </p>
                  <p className="text-[11px] leading-tight text-brand-100">
                    de comida salvada
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 p-3">
                  <p role="img" aria-label="CO₂ evitado" className="text-xl">🌍</p>
                  <p className="font-display text-lg font-extrabold">
                    {impact.kgCo2.toFixed(1)} kg
                  </p>
                  <p className="text-[11px] leading-tight text-brand-100">
                    de CO₂ evitado
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 p-3">
                  <p role="img" aria-label="Dinero ahorrado" className="text-xl">💰</p>
                  <p className="font-display text-lg font-extrabold">
                    S/ {impact.savedSoles.toFixed(0)}
                  </p>
                  <p className="text-[11px] leading-tight text-brand-100">
                    ahorrados
                  </p>
                </div>
              </div>
            </>
          )}
          {pendingImpact.bagsCount > 0 && (
            <p className="mt-3 text-xs text-brand-200">
              + {pendingImpact.kgFood.toFixed(1)} kg en camino: tienes{' '}
              {pendingImpact.bagsCount}{' '}
              {pendingImpact.bagsCount === 1 ? 'bolsa' : 'bolsas'} por recoger.
            </p>
          )}

          {/* Nivel de rescatista */}
          <div className="mt-4 rounded-2xl bg-white/10 p-3">
            <div className="flex items-center justify-between text-sm">
              <p className="font-display font-extrabold">
                {game.level.emoji} Nivel {game.level.n} · {game.level.name}
              </p>
              {game.nextLevel && (
                <p className="text-xs text-brand-100">
                  {game.kgToNext.toFixed(1)} kg para {game.nextLevel.emoji}{' '}
                  Nivel {game.nextLevel.n}
                </p>
              )}
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-accent-400 transition-all duration-700"
                style={{ width: `${Math.max(game.progress * 100, 4)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Logros */}
        <div>
          <h3 className="mb-2 flex items-baseline justify-between">
            <span className="font-display font-extrabold text-neutral-800">
              Logros
            </span>
            <span className="text-xs text-neutral-400">
              {game.earned.length} de {game.earned.length + game.locked.length}
            </span>
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {[...game.earned, ...game.locked].map((badge) => {
              const earned = game.earned.includes(badge)
              return (
                <div
                  key={badge.id}
                  className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-center ${
                    earned
                      ? 'bg-white shadow-sm ring-1 ring-neutral-900/5'
                      : 'bg-neutral-100 opacity-50 grayscale'
                  }`}
                >
                  <span role="img" aria-label={badge.name} className="text-2xl">
                    {badge.emoji}
                  </span>
                  <span className="text-[11px] font-bold leading-tight text-neutral-700">
                    {badge.name}
                  </span>
                  <span className="text-[11px] leading-tight text-neutral-400">
                    {badge.description}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <Link to="/preferencias" className="block">
          <Card className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
              <UtensilsCrossed size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-neutral-800">
                Preferencias de comida
              </h3>
              <p className="truncate text-xs text-neutral-500">{prefsSummary}</p>
            </div>
            <ChevronRight size={18} className="shrink-0 text-neutral-300" />
          </Card>
        </Link>

        <Link to="/ayuda" className="block">
          <Card className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
              <HelpCircle size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-neutral-800">
                Ayuda y soporte
              </h3>
              <p className="truncate text-xs text-neutral-500">
                FAQ, quejas y contacto
              </p>
            </div>
            <ChevronRight size={18} className="shrink-0 text-neutral-300" />
          </Card>
        </Link>

        {/* El impacto ambiental se agrega en el Paso 11 */}

        <Button
          variant="outline"
          fullWidth
          onClick={() => {
            logout()
            navigate('/auth', { replace: true })
          }}
        >
          <LogOut size={18} /> Cerrar sesión
        </Button>
        <p className="text-center text-xs text-neutral-400">
          Al cerrar sesión se borran tus datos y preferencias de este
          dispositivo.
        </p>
      </div>
    </div>
  )
}
