import { NavLink, Outlet } from 'react-router-dom'
import {
  BrainCircuit,
  HeartHandshake,
  LayoutDashboard,
  Leaf,
  LogOut,
  MessageSquareWarning,
  ScanLine,
  ShoppingBag,
} from 'lucide-react'
import { useBusiness } from '../store/business'
import BusinessLogin from '../screens/business/BusinessLogin'

const nav = [
  { to: '/negocios', label: 'Panel', icon: LayoutDashboard, end: true },
  { to: '/negocios/bolsas', label: 'Bolsas de hoy', icon: ShoppingBag, end: false },
  { to: '/negocios/prediccion', label: 'Predicción IA', icon: BrainCircuit, end: false },
  { to: '/negocios/validar', label: 'Validar recojo', icon: ScanLine, end: false },
  { to: '/negocios/reclamos', label: 'Reclamos', icon: MessageSquareWarning, end: false },
  { to: '/negocios/donaciones', label: 'Donaciones', icon: HeartHandshake, end: false },
]

/** Plataforma web para comercios (B2B): sidebar de escritorio + guard de sesión. */
export default function BusinessLayout() {
  const account = useBusiness((s) => s.account)
  const logout = useBusiness((s) => s.logout)

  if (!account) return <BusinessLogin />

  return (
    <div className="flex min-h-screen bg-neutral-50">
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-neutral-200 bg-white">
        <div className="flex items-center gap-2 px-5 py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-brand-600 text-white">
            <Leaf size={18} />
          </span>
          <div>
            <p className="font-display text-lg font-extrabold leading-none text-brand-800">
              ReFood
            </p>
            <p className="text-[11px] font-semibold text-neutral-400">
              Negocios
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-neutral-500 hover:bg-neutral-50'
                }`
              }
            >
              <Icon size={17} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-neutral-100 p-4">
          <p className="truncate text-sm font-bold text-neutral-800">{account}</p>
          <p className="text-xs text-neutral-400">Cuenta corporativa</p>
          <button
            type="button"
            onClick={logout}
            className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-red-600"
          >
            <LogOut size={13} /> Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-8">
        <Outlet />
      </main>
    </div>
  )
}
