import type { Bag } from '../data/types'
import type { Order } from '../store/activity'

/** Unidades restantes de una bolsa descontando las reservas de la sesión. */
export function remainingQty(bag: Bag, orders: Order[]): number {
  const reserved = orders
    .filter((o) => o.bagId === bag.id)
    .reduce((sum, o) => sum + o.quantity, 0)
  return Math.max(0, bag.quantity - reserved)
}

/** Copia de la bolsa con el stock ajustado por las reservas del usuario. */
export function withRemaining(bag: Bag, orders: Order[]): Bag {
  return { ...bag, quantity: remainingQty(bag, orders) }
}
