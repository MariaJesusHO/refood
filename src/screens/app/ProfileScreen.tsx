import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight, LogOut, Mail, Smartphone, UtensilsCrossed } from 'lucide-react'
import { usePrefs } from '../../store/prefs'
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
  const { diet, allergensToAvoid } = usePrefs()
  const navigate = useNavigate()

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
          <div className="min-w-0">
            <h2 className="truncate font-display text-lg font-extrabold">
              {user.name}
            </h2>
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
