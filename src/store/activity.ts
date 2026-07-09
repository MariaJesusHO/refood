import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ActivityState {
  /** IDs de restaurantes favoritos */
  favorites: string[]
  /** true cuando ya se mostró la notificación push simulada de esta sesión */
  pushShown: boolean
  toggleFavorite: (restaurantId: string) => void
  markPushShown: () => void
}

/**
 * Actividad del usuario (favoritos, pedidos, notificaciones). Se guarda en
 * 'refood-activity', clave que el logout elimina.
 */
export const useActivity = create<ActivityState>()(
  persist(
    (set) => ({
      favorites: [],
      pushShown: false,
      toggleFavorite: (id) =>
        set((s) => ({
          favorites: s.favorites.includes(id)
            ? s.favorites.filter((f) => f !== id)
            : [...s.favorites, id],
        })),
      markPushShown: () => set({ pushShown: true }),
    }),
    { name: 'refood-activity' },
  ),
)
