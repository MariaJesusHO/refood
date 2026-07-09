import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Bag } from '../data/types'

interface BusinessState {
  /** Grupo corporativo con sesión activa (ej. "Acurio Restaurantes") */
  account: string | null
  /** Ajustes de stock con los botones +/− sobre las bolsas del día (US7) */
  qtyAdjust: Record<string, number>
  /** Bolsas nuevas publicadas desde la plataforma web (US6/US7) */
  customBags: Bag[]
  /** IDs de bolsas donadas hoy al módulo de donación express */
  donations: string[]
  /** Respuestas a los reclamos de demostración (mock) */
  mockReplies: Record<string, string>
  signIn: (group: string) => void
  logout: () => void
  adjustQty: (bagId: string, delta: number) => void
  publishBag: (bag: Bag) => void
  donate: (bagId: string) => void
  replyMockComplaint: (complaintId: string, text: string) => void
}

export const useBusiness = create<BusinessState>()(
  persist(
    (set) => ({
      account: null,
      qtyAdjust: {},
      customBags: [],
      donations: [],
      mockReplies: {},
      signIn: (group) => set({ account: group }),
      logout: () =>
        set({
          account: null,
          qtyAdjust: {},
          customBags: [],
          donations: [],
          mockReplies: {},
        }),
      adjustQty: (bagId, delta) =>
        set((s) => ({
          qtyAdjust: {
            ...s.qtyAdjust,
            [bagId]: (s.qtyAdjust[bagId] ?? 0) + delta,
          },
        })),
      publishBag: (bag) =>
        set((s) => ({ customBags: [...s.customBags, bag] })),
      donate: (bagId) =>
        set((s) => ({ donations: [...s.donations, bagId] })),
      replyMockComplaint: (complaintId, text) =>
        set((s) => ({
          mockReplies: { ...s.mockReplies, [complaintId]: text },
        })),
    }),
    { name: 'refood-business' },
  ),
)
