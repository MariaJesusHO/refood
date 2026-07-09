export type RestaurantType =
  | 'fast_food'
  | 'casual_dining'
  | 'cafe'
  | 'bakery'
  | 'hotel_restaurant'

export type BagCategory =
  | 'desayuno'
  | 'almuerzo'
  | 'cena'
  | 'postres'
  | 'panaderia'

export type DietTag = 'vegetariano' | 'vegano' | 'sin_gluten' | 'sin_lactosa'

export type Allergen =
  | 'gluten'
  | 'lactosa'
  | 'huevo'
  | 'mariscos'
  | 'pescado'
  | 'frutos_secos'
  | 'soya'

export interface Restaurant {
  id: string
  name: string
  branch: string
  group: string
  type: RestaurantType
  description: string
  address: string
  district: string
  lat: number
  lng: number
  image: string
  rating: number
  reviewCount: number
  /** Trazabilidad sanitaria: comercio con registro DIGESA verificado */
  digesaVerified: boolean
}

export interface Bag {
  id: string
  restaurantId: string
  title: string
  category: BagCategory
  /** Qué suele traer, sin prometer contenido exacto (contenido variable) */
  description: string
  dietTags: DietTag[]
  allergens: Allergen[]
  originalPrice: number
  price: number
  /** Unidades disponibles hoy; 0 = agotado */
  quantity: number
  /** Ventana de recojo de hoy, formato HH:mm (24h). Al pasar pickupEnd la oferta se bloquea (US3) */
  pickupStart: string
  pickupEnd: string
  image: string
  /** Impacto estimado por bolsa */
  kgFood: number
  kgCo2: number
}

export interface Review {
  id: string
  restaurantId: string
  userName: string
  rating: number
  date: string
  text: string
  /** Derecho de réplica del comercio */
  reply?: { text: string; date: string }
}
