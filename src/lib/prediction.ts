import type { Restaurant } from '../data/types'

/**
 * "Modelo predictivo" simulado para el prototipo: genera pronósticos
 * deterministas (mismos resultados por local) a partir de un hash del id,
 * imitando la analítica predictiva de mermas descrita en el modelo de
 * negocio (SaaS corporativo, sección 1.3.1 del informe).
 */

const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
/** La merma sube hacia el fin de semana (patrón típico de food service) */
const weekdayFactor = [0.8, 0.85, 0.9, 1.0, 1.35, 1.45, 1.1]

function hash(s: string): number {
  let h = 0
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997
  return h
}

export interface DayForecast {
  day: string
  /** Bolsas de excedente previstas */
  predicted: number
  /** Banda de confianza ± */
  margin: number
  isPeak: boolean
}

export interface BranchForecast {
  restaurant: Restaurant
  days: DayForecast[]
  weekTotal: number
  peakDay: string
  /** Hora sugerida de publicación */
  suggestedTime: string
  /** Descuento sugerido para maximizar rescate */
  suggestedDiscount: number
  /** Ingresos estimados si se publica lo sugerido (S/) */
  recoverable: number
  kgCo2Avoidable: number
  /** Precisión simulada del modelo para este local */
  accuracy: number
}

export function forecastBranch(restaurant: Restaurant): BranchForecast {
  const seed = hash(restaurant.id)
  const base = 3 + (seed % 5) // 3–7 bolsas base por día

  const days: DayForecast[] = dayNames.map((day, i) => {
    const noise = ((seed * (i + 3)) % 10) / 10 - 0.5 // -0.5 a +0.4
    const predicted = Math.max(1, Math.round(base * weekdayFactor[i] + noise))
    return {
      day,
      predicted,
      margin: Math.max(1, Math.round(predicted * 0.2)),
      isPeak: false,
    }
  })
  const peak = days.reduce((a, b) => (b.predicted > a.predicted ? b : a))
  peak.isPeak = true

  const weekTotal = days.reduce((s, d) => s + d.predicted, 0)
  const avgPrice = 12 + (seed % 8) // S/ 12–19 por bolsa
  const suggestedDiscount = 55 + (seed % 16) // 55–70 %

  // Hora sugerida: 30-60 min antes del cierre típico según tipo de local
  const closeHour = restaurant.type === 'bakery' || restaurant.type === 'cafe' ? 19 : 21
  const suggestedTime = `${closeHour}:${seed % 2 === 0 ? '00' : '30'}`

  return {
    restaurant,
    days,
    weekTotal,
    peakDay: peak.day,
    suggestedTime,
    suggestedDiscount,
    recoverable: weekTotal * avgPrice,
    kgCo2Avoidable: weekTotal * 2.7,
    accuracy: 87 + (seed % 9), // 87–95 %
  }
}
