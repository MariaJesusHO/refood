import type { Bag } from '../data/types'

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export type PickupStatus = 'upcoming' | 'active' | 'expired'

/**
 * Estado de la ventana de recojo respecto a la hora actual.
 * Al pasar pickupEnd la oferta se bloquea automáticamente (US3, inocuidad).
 */
export function pickupStatus(bag: Bag, now: Date = new Date()): PickupStatus {
  const mins = now.getHours() * 60 + now.getMinutes()
  if (mins < toMinutes(bag.pickupStart)) return 'upcoming'
  if (mins <= toMinutes(bag.pickupEnd)) return 'active'
  return 'expired'
}

/** Una bolsa se puede reservar si tiene stock y su ventana no ha vencido. */
export function isBookable(bag: Bag, now: Date = new Date()): boolean {
  return bag.quantity > 0 && pickupStatus(bag, now) !== 'expired'
}

export function formatWindow(bag: Bag): string {
  const fmt = (hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number)
    const suffix = h < 12 ? 'a. m.' : 'p. m.'
    const hour12 = h % 12 === 0 ? 12 : h % 12
    return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`
  }
  return `${fmt(bag.pickupStart)} – ${fmt(bag.pickupEnd)}`
}
