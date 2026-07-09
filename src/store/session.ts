import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type AuthMethod = 'email' | 'phone' | 'google' | 'apple'

export interface SessionUser {
  id: string
  name: string
  contact: string
  method: AuthMethod
}

interface SessionState {
  user: SessionUser | null
  /** true cuando el usuario ya vio el onboarding en esta sesión */
  onboarded: boolean
  signIn: (user: Omit<SessionUser, 'id'>) => void
  completeOnboarding: () => void
  logout: () => void
}

/**
 * Sesión simulada (sin backend): se persiste en localStorage mientras la
 * sesión está activa y se borra por completo al cerrar sesión.
 */
export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      onboarded: false,
      signIn: (user) =>
        set({ user: { ...user, id: crypto.randomUUID() }, onboarded: false }),
      completeOnboarding: () => set({ onboarded: true }),
      logout: () => {
        // Al cerrar sesión se limpia toda la data guardada del usuario
        localStorage.removeItem('refood-prefs')
        localStorage.removeItem('refood-activity')
        set({ user: null, onboarded: false })
      },
    }),
    { name: 'refood-session' },
  ),
)
