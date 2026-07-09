import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Allergen, BagCategory, DietTag } from '../data/types'

interface PrefsState {
  diet: DietTag[]
  allergensToAvoid: Allergen[]
  favoriteCategories: BagCategory[]
  toggleDiet: (tag: DietTag) => void
  toggleAllergen: (a: Allergen) => void
  toggleCategory: (c: BagCategory) => void
  reset: () => void
}

const toggle = <T,>(list: T[], item: T): T[] =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item]

/**
 * Preferencias alimentarias del usuario. Se guardan en 'refood-prefs',
 * clave que el logout elimina (los datos viven solo mientras dura la sesión).
 */
export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      diet: [],
      allergensToAvoid: [],
      favoriteCategories: [],
      toggleDiet: (tag) => set((s) => ({ diet: toggle(s.diet, tag) })),
      toggleAllergen: (a) =>
        set((s) => ({ allergensToAvoid: toggle(s.allergensToAvoid, a) })),
      toggleCategory: (c) =>
        set((s) => ({ favoriteCategories: toggle(s.favoriteCategories, c) })),
      reset: () =>
        set({ diet: [], allergensToAvoid: [], favoriteCategories: [] }),
    }),
    { name: 'refood-prefs' },
  ),
)
