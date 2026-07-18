import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type PaymentMethod = 'yape' | 'plin' | 'card' | 'applepay' | 'pickup'

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  yape: 'Yape',
  plin: 'Plin',
  card: 'Tarjeta de crédito o débito',
  applepay: 'Apple Pay',
  pickup: 'Pago al recoger',
}

export interface GeneralComplaint {
  id: string
  userName: string
  text: string
  photoName?: string
  date: string
}

export interface Order {
  /** Código corto de recojo, ej. RF-8F3K2 (contenido del QR) */
  id: string
  bagId: string
  restaurantId: string
  quantity: number
  total: number
  paymentMethod: PaymentMethod
  /**
   * Solo para pago al recoger con efectivo: con cuánto pagará el usuario,
   * para que el local prepare el vuelto. undefined = monto exacto o
   * pago digital en el local.
   */
  cashAmount?: number
  status: 'reserved' | 'picked_up'
  createdAt: string
  pickedUpAt?: string
  /** Reseña del usuario tras el recojo (Paso 10). Siempre opcional. */
  review?: { rating: number; text: string; date: string }
  /** true si el usuario eligió no dejar reseña ("Ahora no") */
  reviewSkipped?: boolean
  /** Reclamo con foto (US4, Paso 10) */
  complaint?: { text: string; photoName?: string; date: string }
  /** Respuesta del comercio al reclamo (US4, lado negocio) */
  complaintReply?: { text: string; date: string }
}

interface ActivityState {
  /** IDs de restaurantes favoritos */
  favorites: string[]
  /** true cuando ya se mostró la notificación push simulada de esta sesión */
  pushShown: boolean
  orders: Order[]
  /** Quejas generales enviadas desde la pantalla de Ayuda (no vinculadas a un pedido) */
  generalComplaints: GeneralComplaint[]
  toggleFavorite: (restaurantId: string) => void
  markPushShown: () => void
  addGeneralComplaint: (text: string, userName: string, photoName?: string) => void
  addOrder: (
    order: Omit<Order, 'id' | 'createdAt' | 'status'>,
  ) => Order
  cancelOrder: (orderId: string) => void
  /** Simula la validación del QR en el local (US8) */
  markPickedUp: (orderId: string) => void
  addReview: (orderId: string, rating: number, text: string) => void
  skipReview: (orderId: string) => void
  /** Reclamo con foto para el comercio (US4) */
  addComplaint: (orderId: string, text: string, photoName?: string) => void
  /** El comercio responde el reclamo desde la plataforma web */
  respondComplaint: (orderId: string, text: string) => void
  reset: () => void
}

function orderCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return `RF-${Array.from(
    { length: 5 },
    () => chars[Math.floor(Math.random() * chars.length)],
  ).join('')}`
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
      orders: [],
      generalComplaints: [],
      toggleFavorite: (id) =>
        set((s) => ({
          favorites: s.favorites.includes(id)
            ? s.favorites.filter((f) => f !== id)
            : [...s.favorites, id],
        })),
      markPushShown: () => set({ pushShown: true }),
      addGeneralComplaint: (text, userName, photoName) =>
        set((s) => ({
          generalComplaints: [
            {
              id: `gc-${Date.now()}`,
              userName,
              text,
              photoName,
              date: new Date().toISOString(),
            },
            ...s.generalComplaints,
          ],
        })),
      addOrder: (order) => {
        const created: Order = {
          ...order,
          id: orderCode(),
          createdAt: new Date().toISOString(),
          status: 'reserved',
        }
        set((s) => ({ orders: [created, ...s.orders] }))
        return created
      },
      cancelOrder: (orderId) =>
        set((s) => ({ orders: s.orders.filter((o) => o.id !== orderId) })),
      markPickedUp: (orderId) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? { ...o, status: 'picked_up', pickedUpAt: new Date().toISOString() }
              : o,
          ),
        })),
      addReview: (orderId, rating, text) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? { ...o, review: { rating, text, date: new Date().toISOString() } }
              : o,
          ),
        })),
      skipReview: (orderId) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId ? { ...o, reviewSkipped: true } : o,
          ),
        })),
      addComplaint: (orderId, text, photoName) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  complaint: { text, photoName, date: new Date().toISOString() },
                }
              : o,
          ),
        })),
      respondComplaint: (orderId, text) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? { ...o, complaintReply: { text, date: new Date().toISOString() } }
              : o,
          ),
        })),
      reset: () => set({ favorites: [], pushShown: false, orders: [], generalComplaints: [] }),
    }),
    { name: 'refood-activity' },
  ),
)
