import { bags as staticBags } from '../data/bags'
import type { Bag } from '../data/types'
import type { Order } from '../store/activity'

export interface Impact {
  bagsCount: number
  kgFood: number
  kgCo2: number
  savedSoles: number
}

const EMPTY: Impact = { bagsCount: 0, kgFood: 0, kgCo2: 0, savedSoles: 0 }

/** Impacto acumulado de un conjunto de pedidos (US2). */
export function computeImpact(orders: Order[], catalog: Bag[] = staticBags): Impact {
  return orders.reduce((acc, order) => {
    const bag = catalog.find((b) => b.id === order.bagId)
    if (!bag) return acc
    return {
      bagsCount: acc.bagsCount + order.quantity,
      kgFood: acc.kgFood + bag.kgFood * order.quantity,
      kgCo2: acc.kgCo2 + bag.kgCo2 * order.quantity,
      savedSoles:
        acc.savedSoles + (bag.originalPrice - bag.price) * order.quantity,
    }
  }, EMPTY)
}

/** Impacto de una sola bolsa (para mostrar en la confirmación de reserva). */
export function bagImpact(bagId: string, quantity: number, catalog: Bag[] = staticBags): Impact {
  const bag = catalog.find((b) => b.id === bagId)
  if (!bag) return EMPTY
  return {
    bagsCount: quantity,
    kgFood: bag.kgFood * quantity,
    kgCo2: bag.kgCo2 * quantity,
    savedSoles: (bag.originalPrice - bag.price) * quantity,
  }
}
