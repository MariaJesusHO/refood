import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { usePrefs } from './prefs'
import { useActivity } from './activity'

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
  /** El onboarding solo se muestra en el flujo de registro */
  signIn: (
    user: Omit<SessionUser, 'id'>,
    opts?: { isRegister?: boolean },
  ) => void
  completeOnboarding: () => void
  updateName: (name: string) => void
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
      signIn: (user, opts) =>
        set({
          user: { ...user, id: crypto.randomUUID() },
          onboarded: !opts?.isRegister,
        }),
      completeOnboarding: () => set({ onboarded: true }),
      updateName: (name) =>
        set((s) => (s.user ? { user: { ...s.user, name } } : s)),
      logout: () => {
        // Al cerrar sesión se limpia toda la data del usuario: estado en
        // memoria de los otros stores y sus copias persistidas.
        usePrefs.getState().reset()
        useActivity.getState().reset()
        localStorage.removeItem('refood-prefs')
        localStorage.removeItem('refood-activity')
        set({ user: null, onboarded: false })
      },
    }),
    { name: 'refood-session' },
  ),
)
