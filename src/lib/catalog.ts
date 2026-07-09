import { useMemo } from 'react'
import { bags as staticBags } from '../data/bags'
import type { Bag } from '../data/types'
import { useBusiness } from '../store/business'

/**
 * Catálogo del día: bolsas base + ajustes de stock y bolsas publicadas desde
 * la plataforma de negocios. Es la única fuente que deben leer las pantallas
 * del consumidor para que lo publicado por el comercio se refleje al instante.
 */
export function mergeCatalog(
  qtyAdjust: Record<string, number>,
  customBags: Bag[],
): Bag[] {
  const adjusted = staticBags.map((bag) => {
    const delta = qtyAdjust[bag.id] ?? 0
    return delta === 0
      ? bag
      : { ...bag, quantity: Math.max(0, bag.quantity + delta) }
  })
  return [...adjusted, ...customBags]
}

export function useCatalog(): Bag[] {
  const qtyAdjust = useBusiness((s) => s.qtyAdjust)
  const customBags = useBusiness((s) => s.customBags)
  return useMemo(() => mergeCatalog(qtyAdjust, customBags), [qtyAdjust, customBags])
}
