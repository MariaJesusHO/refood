import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Compass, Heart, Map, ReceiptText, User } from 'lucide-react'

const tabs = [
  { to: '/', key: 'explore', icon: Compass, end: true },
  { to: '/mapa', key: 'map', icon: Map, end: false },
  { to: '/pedidos', key: 'orders', icon: ReceiptText, end: false },
  { to: '/favoritos', key: 'favorites', icon: Heart, end: false },
  { to: '/perfil', key: 'profile', icon: User, end: false },
]

export default function TabBar() {
  const { t } = useTranslation()
  return (
    <nav className="z-30 flex shrink-0 border-t border-neutral-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      {tabs.map(({ to, key, icon: Icon, end }) => (
        <NavLink
          key={key}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition-colors ${
              isActive ? 'text-brand-600' : 'text-neutral-400'
            }`
          }
        >
          <Icon size={22} strokeWidth={2.2} />
          {t(`tabs.${key}`)}
        </NavLink>
      ))}
    </nav>
  )
}
