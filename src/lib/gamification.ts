import type { Bag } from '../data/types'
import type { Order } from '../store/activity'
import { computeImpact } from './impact'

export interface Level {
  n: number
  name: string
  emoji: string
  /** kg de comida salvada necesarios para alcanzarlo */
  minKg: number
}

export const levels: Level[] = [
  { n: 1, name: 'Semilla', emoji: '🌱', minKg: 0 },
  { n: 2, name: 'Brote', emoji: '🌿', minKg: 2 },
  { n: 3, name: 'Rescatista', emoji: '🥗', minKg: 5 },
  { n: 4, name: 'Guardián Verde', emoji: '🛡️', minKg: 10 },
  { n: 5, name: 'Héroe del Planeta', emoji: '🌍', minKg: 20 },
]

export interface BadgeDef {
  id: string
  name: string
  emoji: string
  description: string
  achieved: (ctx: BadgeContext) => boolean
}

interface BadgeContext {
  pickedUp: Order[]
  kgFood: number
  kgCo2: number
  distinctRestaurants: number
  reviews: number
}

export const badges: BadgeDef[] = [
  {
    id: 'primer-rescate',
    name: 'Primer rescate',
    emoji: '🛍️',
    description: 'Recogiste tu primera bolsa sorpresa',
    achieved: (c) => c.pickedUp.length >= 1,
  },
  {
    id: 'en-racha',
    name: 'En racha',
    emoji: '🔥',
    description: 'Rescataste 3 bolsas',
    achieved: (c) => c.pickedUp.reduce((s, o) => s + o.quantity, 0) >= 3,
  },
  {
    id: 'explorador',
    name: 'Explorador',
    emoji: '🧭',
    description: 'Compraste en 3 comercios distintos',
    achieved: (c) => c.distinctRestaurants >= 3,
  },
  {
    id: 'critico',
    name: 'Crítico gastronómico',
    emoji: '⭐',
    description: 'Publicaste tu primera reseña',
    achieved: (c) => c.reviews >= 1,
  },
  {
    id: 'cinco-kg',
    name: '5 kg salvados',
    emoji: '🥗',
    description: 'Salvaste 5 kg de comida del desperdicio',
    achieved: (c) => c.kgFood >= 5,
  },
  {
    id: 'aire-limpio',
    name: 'Aire limpio',
    emoji: '💨',
    description: 'Evitaste 10 kg de CO₂',
    achieved: (c) => c.kgCo2 >= 10,
  },
]

export interface GamificationState {
  level: Level
  nextLevel?: Level
  /** Progreso 0–1 hacia el siguiente nivel */
  progress: number
  kgToNext: number
  earned: BadgeDef[]
  locked: BadgeDef[]
}

export function computeGamification(
  orders: Order[],
  catalog?: Bag[],
): GamificationState {
  const pickedUp = orders.filter((o) => o.status === 'picked_up')
  const impact = computeImpact(pickedUp, catalog)
  const ctx: BadgeContext = {
    pickedUp,
    kgFood: impact.kgFood,
    kgCo2: impact.kgCo2,
    distinctRestaurants: new Set(pickedUp.map((o) => o.restaurantId)).size,
    reviews: orders.filter((o) => o.review).length,
  }

  const level = [...levels].reverse().find((l) => impact.kgFood >= l.minKg)!
  const nextLevel = levels.find((l) => l.n === level.n + 1)
  const progress = nextLevel
    ? Math.min(
        1,
        (impact.kgFood - level.minKg) / (nextLevel.minKg - level.minKg),
      )
    : 1

  return {
    level,
    nextLevel,
    progress,
    kgToNext: nextLevel ? Math.max(0, nextLevel.minKg - impact.kgFood) : 0,
    earned: badges.filter((b) => b.achieved(ctx)),
    locked: badges.filter((b) => !b.achieved(ctx)),
  }
}
