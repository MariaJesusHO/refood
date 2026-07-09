import type { Bag, BagCategory, Restaurant } from '../data/types'
import type { Order } from '../store/activity'
import { restaurants } from '../data/restaurants'
import { haversineKm } from './geo'
import { isBookable } from './pickup'
import { withRemaining } from './orders'
import { matchBag } from './preferences'
import { computeImpact } from './impact'

export interface RefiItem {
  bag: Bag
  restaurant: Restaurant
  distanceKm: number
}

export interface RefiReply {
  text: string
  items?: RefiItem[]
}

interface RefiContext {
  catalog: Bag[]
  orders: Order[]
  prefs: { diet: string[]; allergensToAvoid: string[]; favoriteCategories: string[] }
  location: { lat: number; lng: number }
  userName: string
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

const categoryKeywords: [RegExp, BagCategory][] = [
  [/postre|dulce|torta|pastel/, 'postres'],
  [/desayun|manana/, 'desayuno'],
  [/almuerzo|almorzar|mediodia/, 'almuerzo'],
  [/cena|cenar|noche/, 'cena'],
  [/pan(?!ca)|panader/, 'panaderia'],
]

/**
 * "Motor de IA" de Refi: reglas de intención sobre el catálogo real.
 * Simulado para el prototipo, pero responde con datos vivos de la app.
 */
export function refiReply(input: string, ctx: RefiContext): RefiReply {
  const q = normalize(input)

  // Intención: ayuda / cómo funciona
  if (/como funciona|que es refood|ayuda|no entiendo/.test(q)) {
    return {
      text:
        'Los comercios publican bolsas sorpresa con la comida que no vendieron en el día, hasta 70 % más baratas. Reservas en la app, pagas como prefieras (¡incluso al recoger!) y muestras tu QR en el local dentro de la ventana horaria. Cada bolsa que rescatas evita desperdicio y CO₂. 🌱',
    }
  }

  // Intención: mi impacto
  if (/impacto|cuanto (he )?salvad|co2|mis logros/.test(q)) {
    const impact = computeImpact(
      ctx.orders.filter((o) => o.status === 'picked_up'),
      ctx.catalog,
    )
    return {
      text:
        impact.bagsCount === 0
          ? 'Aún no has recogido tu primera bolsa. Cuando lo hagas, aquí te contaré cuánta comida y CO₂ has salvado. ¿Te muestro opciones disponibles ahora?'
          : `¡Vas muy bien, ${ctx.userName}! Has rescatado ${impact.bagsCount} ${impact.bagsCount === 1 ? 'bolsa' : 'bolsas'}: ${impact.kgFood.toFixed(1)} kg de comida salvada, ${impact.kgCo2.toFixed(1)} kg de CO₂ evitados y S/ ${impact.savedSoles.toFixed(0)} ahorrados. 💚`,
    }
  }

  // Construcción de candidatos: bolsas reservables ahora
  let candidates: RefiItem[] = ctx.catalog
    .map((b) => withRemaining(b, ctx.orders))
    .filter((b) => isBookable(b))
    .map((bag) => {
      const restaurant = restaurants.find((r) => r.id === bag.restaurantId)!
      return { bag, restaurant, distanceKm: haversineKm(ctx.location, restaurant) }
    })

  const notes: string[] = []

  // Filtro por categoría
  const category = categoryKeywords.find(([re]) => re.test(q))?.[1]
  if (category) {
    candidates = candidates.filter((i) => i.bag.category === category)
    notes.push(
      { desayuno: 'para el desayuno', almuerzo: 'de almuerzo', cena: 'para la cena', postres: 'dulces', panaderia: 'de panadería' }[category],
    )
  }

  // Filtro por dieta
  if (/vegan/.test(q)) {
    candidates = candidates.filter((i) => i.bag.dietTags.includes('vegano'))
    notes.push('veganas')
  } else if (/vegetarian/.test(q)) {
    candidates = candidates.filter(
      (i) =>
        i.bag.dietTags.includes('vegetariano') || i.bag.dietTags.includes('vegano'),
    )
    notes.push('vegetarianas')
  }
  if (/sin gluten/.test(q)) {
    candidates = candidates.filter((i) => !i.bag.allergens.includes('gluten'))
    notes.push('sin gluten')
  }

  // Filtro por precio ("menos de 15", "máximo 20 soles")
  const priceMatch = q.match(/(?:menos de|maximo|max|hasta|por)\s*s?\/?\s*(\d+)/)
  if (priceMatch) {
    const max = Number(priceMatch[1])
    candidates = candidates.filter((i) => i.bag.price <= max)
    notes.push(`por menos de S/ ${max}`)
  }

  // Filtro por comercio o distrito mencionado
  const named = restaurants.find(
    (r) =>
      q.includes(normalize(r.name)) || q.includes(normalize(r.district)),
  )
  if (named) {
    candidates = candidates.filter(
      (i) =>
        i.restaurant.name === named.name || i.restaurant.district === named.district,
    )
    notes.push(`en ${q.includes(normalize(named.district)) ? named.district : named.name}`)
  }

  // Respeta tus preferencias: evita bolsas con tus alérgenos
  const before = candidates.length
  candidates = candidates.filter(
    (i) => matchBag(i.bag, ctx.prefs).warnings.length === 0,
  )
  const excluded = before - candidates.length

  candidates.sort((a, b) => a.distanceKm - b.distanceKm)
  const items = candidates.slice(0, 3)

  if (items.length === 0) {
    return {
      text: `No encontré bolsas ${notes.join(', ') || 'disponibles'} en este momento 😕. Las ventanas de recojo cambian durante el día: prueba más tarde o pregúntame por otra categoría.`,
    }
  }

  const intro = notes.length
    ? `Encontré ${items.length} ${items.length === 1 ? 'opción' : 'opciones'} ${notes.join(', ')}, ordenadas por cercanía:`
    : `Esto es lo que puedes rescatar cerca de ti ahora mismo:`
  const suffix =
    excluded > 0
      ? ` (Descarté ${excluded} ${excluded === 1 ? 'opción' : 'opciones'} por tus preferencias alimentarias.)`
      : ''

  return { text: intro + suffix, items }
}

export const refiSuggestions = [
  '¿Qué puedo cenar hoy?',
  'Postres por menos de 10 soles',
  'Opciones vegetarianas cerca',
  '¿Cuál es mi impacto?',
  '¿Cómo funciona ReFood?',
]
