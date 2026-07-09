import { Navigate, Outlet, useLocation } from 'react-router-dom'
import TabBar from '../components/ui/TabBar'
import { useSession } from '../store/session'

/**
 * Zona autenticada de la app del consumidor: exige sesión activa
 * y muestra la barra de navegación inferior.
 */
export default function AppShell() {
  const user = useSession((s) => s.user)
  const onboarded = useSession((s) => s.onboarded)
  const location = useLocation()

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location }} />
  }
  if (!onboarded) {
    return <Navigate to="/onboarding" replace />
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        <Outlet />
      </div>
      <TabBar />
    </div>
  )
}
