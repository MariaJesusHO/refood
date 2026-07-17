import type { Bag, BagCategory, Allergen, DietTag } from './types'

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=800&q=80&auto=format&fit=crop`

/**
 * Modo demo: las ventanas de recojo se generan respecto a la hora en que se
 * abre la app, para que el prototipo siempre tenga bolsas activas ('active'),
 * algunas próximas ('soon') y un par ya vencidas ('past', para mostrar la
 * sección "Ya no disponibles" y el módulo de donación).
 */
const nowMin = (() => {
  const d = new Date()
  return d.getHours() * 60 + d.getMinutes()
})()

const fmt = (m: number) => {
  const clamped = Math.max(0, Math.min(23 * 60 + 55, Math.round(m / 5) * 5))
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`
}

function demoWindow(slot: 'active' | 'soon' | 'past', durationMin = 150) {
  if (slot === 'active') {
    return {
      pickupStart: fmt(nowMin - 30),
      pickupEnd: fmt(Math.min(nowMin + durationMin, 23 * 60 + 55)),
    }
  }
  if (slot === 'soon') {
    return {
      pickupStart: fmt(Math.min(nowMin + 120, 22 * 60)),
      pickupEnd: fmt(Math.min(nowMin + 240, 23 * 60 + 55)),
    }
  }
  return {
    pickupStart: fmt(Math.max(nowMin - 300, 8 * 60)),
    pickupEnd: fmt(Math.max(nowMin - 120, 9 * 60)),
  }
}

/**
 * Bolsas sorpresa del día. El contenido es variable por naturaleza del modelo:
 * la descripción indica qué "suele traer", nunca un contenido exacto.
 * Ventanas de recojo repartidas a lo largo del día para que el prototipo
 * siempre tenga ofertas activas en una demo.
 */
export const bags: Bag[] = [
  // ── KFC Plaza San Miguel ──────────────────────────────────────────
  {
    id: 'bag-kfc-1',
    restaurantId: 'kfc-san-miguel',
    title: 'Bolsa sorpresa — Pollo y complementos',
    category: 'cena',
    description:
      'Suele traer piezas de pollo del día, papas o puré y un complemento. Contenido variable según lo que quede al cierre.',
    dietTags: [],
    allergens: ['gluten', 'soya'],
    originalPrice: 36.0,
    price: 12.9,
    quantity: 4,
    ...demoWindow('active'),
    image: img('1513639776629-7b61b0ac49cb'),
    kgFood: 1.0,
    kgCo2: 2.7,
  },
  {
    id: 'bag-kfc-2',
    restaurantId: 'kfc-san-miguel',
    title: 'Bolsa dulce — Postres del día',
    category: 'postres',
    description:
      'Pie de manzana, helados y postres de la vitrina que no se vendieron en el turno.',
    dietTags: ['vegetariano'],
    allergens: ['gluten', 'lactosa', 'huevo'],
    originalPrice: 18.0,
    price: 6.9,
    quantity: 2,
    ...demoWindow('active'),
    image: img('1488477181946-6428a0291777'),
    kgFood: 0.5,
    kgCo2: 1.4,
  },

  // ── Chili's Óvalo Gutiérrez ───────────────────────────────────────
  {
    id: 'bag-chilis-1',
    restaurantId: 'chilis-ovalo-gutierrez',
    title: 'Bolsa tex-mex — Platos del día',
    category: 'cena',
    description:
      'Suele traer fajitas, quesadillas o costillas con guarniciones del turno de la tarde.',
    dietTags: [],
    allergens: ['gluten', 'lactosa'],
    originalPrice: 55.0,
    price: 18.9,
    quantity: 3,
    ...demoWindow('active'),
    image: img('1544025162-d76694265947'),
    kgFood: 1.2,
    kgCo2: 3.2,
  },

  // ── Pizza Hut Benavides ───────────────────────────────────────────
  {
    id: 'bag-pizzahut-1',
    restaurantId: 'pizzahut-benavides',
    title: 'Bolsa sorpresa — Pizzas del turno',
    category: 'cena',
    description:
      'Pizzas personales o familiares que no se vendieron, recién horneadas. La variedad depende del día.',
    dietTags: [],
    allergens: ['gluten', 'lactosa'],
    originalPrice: 42.0,
    price: 14.9,
    quantity: 0,
    ...demoWindow('active'),
    image: img('1565299624946-b28f40a0ae38'),
    kgFood: 1.1,
    kgCo2: 2.9,
  },
  {
    id: 'bag-pizzahut-2',
    restaurantId: 'pizzahut-benavides',
    title: 'Bolsa vegetariana — Pizza veggie',
    category: 'almuerzo',
    description:
      'Pizzas vegetarianas del mediodía: champiñones, pimientos y aceitunas. Sin carnes.',
    dietTags: ['vegetariano'],
    allergens: ['gluten', 'lactosa'],
    originalPrice: 38.0,
    price: 12.9,
    quantity: 2,
    ...demoWindow('soon'),
    image: img('1565299624946-b28f40a0ae38'),
    kgFood: 1.0,
    kgCo2: 2.7,
  },

  // ── Starbucks Los Conquistadores ──────────────────────────────────
  {
    id: 'bag-starbucks-1',
    restaurantId: 'starbucks-conquistadores',
    title: 'Bolsa de vitrina — Sándwiches y repostería',
    category: 'desayuno',
    description:
      'Suele traer sándwiches, wraps, muffins o tortas del mostrador del día.',
    dietTags: [],
    allergens: ['gluten', 'lactosa', 'huevo', 'frutos_secos'],
    originalPrice: 28.0,
    price: 9.9,
    quantity: 5,
    ...demoWindow('active', 120),
    image: img('1495474472287-4d71bcdd2085'),
    kgFood: 0.7,
    kgCo2: 1.9,
  },

  // ── Tanta San Isidro ──────────────────────────────────────────────
  {
    id: 'bag-tanta-1',
    restaurantId: 'tanta-san-isidro',
    title: 'Bolsa criolla — Platos del día',
    category: 'almuerzo',
    description:
      'Suele traer un plato de fondo criollo (ají de gallina, lomo saltado o seco) con guarnición y una empanada.',
    dietTags: [],
    allergens: ['gluten', 'lactosa'],
    originalPrice: 45.0,
    price: 15.9,
    quantity: 3,
    ...demoWindow('active', 90),
    image: img('1555396273-367ea4eb4db5'),
    kgFood: 1.0,
    kgCo2: 2.7,
  },
  {
    id: 'bag-tanta-2',
    restaurantId: 'tanta-san-isidro',
    title: 'Bolsa dulce — Postres de vitrina',
    category: 'postres',
    description:
      'Selección de postres peruanos: suspiro, crema volteada, alfajores o torta del día.',
    dietTags: ['vegetariano'],
    allergens: ['gluten', 'lactosa', 'huevo'],
    originalPrice: 24.0,
    price: 8.9,
    quantity: 1,
    ...demoWindow('soon'),
    image: img('1578985545062-69928b1d9587'),
    kgFood: 0.5,
    kgCo2: 1.4,
  },

  // ── La Mar Cebichería ─────────────────────────────────────────────
  {
    id: 'bag-lamar-1',
    restaurantId: 'lamar-miraflores',
    title: 'Bolsa marina — Causas y arroces',
    category: 'almuerzo',
    description:
      'Suele traer causas, arroz con mariscos o jaleas del servicio de almuerzo. No incluye cebiche fresco.',
    dietTags: [],
    allergens: ['pescado', 'mariscos'],
    originalPrice: 62.0,
    price: 21.9,
    quantity: 2,
    ...demoWindow('past'),
    image: img('1504674900247-0877df9cc836'),
    kgFood: 1.0,
    kgCo2: 2.7,
  },

  // ── Madam Tusan ───────────────────────────────────────────────────
  {
    id: 'bag-madamtusan-1',
    restaurantId: 'madamtusan-santa-cruz',
    title: 'Bolsa chifa — Especialidades del wok',
    category: 'cena',
    description:
      'Suele traer arroz chaufa, tallarín saltado y wantanes del último turno del wok.',
    dietTags: [],
    allergens: ['gluten', 'soya', 'huevo'],
    originalPrice: 48.0,
    price: 16.9,
    quantity: 4,
    ...demoWindow('active'),
    image: img('1563245372-f21724e3856d'),
    kgFood: 1.1,
    kgCo2: 2.9,
  },
  {
    id: 'bag-madamtusan-2',
    restaurantId: 'madamtusan-santa-cruz',
    title: 'Bolsa veggie — Wok vegetariano',
    category: 'cena',
    description:
      'Chaufa de verduras, verduras salteadas al wok y gyozas de verduras. Sin carnes ni mariscos.',
    dietTags: ['vegetariano', 'vegano'],
    allergens: ['gluten', 'soya'],
    originalPrice: 38.0,
    price: 13.9,
    quantity: 2,
    ...demoWindow('active'),
    image: img('1540189549336-e6e99c3679fe'),
    kgFood: 1.0,
    kgCo2: 2.7,
  },

  // ── Papacho's Larcomar ────────────────────────────────────────────
  {
    id: 'bag-papachos-1',
    restaurantId: 'papachos-larcomar',
    title: 'Bolsa burger — Combos del día',
    category: 'cena',
    description:
      'Suele traer una hamburguesa completa con papas nativas y alitas del turno.',
    dietTags: [],
    allergens: ['gluten', 'lactosa', 'huevo'],
    originalPrice: 52.0,
    price: 17.9,
    quantity: 1,
    ...demoWindow('active', 180),
    image: img('1550547660-d9450f859349'),
    kgFood: 1.0,
    kgCo2: 2.7,
  },

  // ── San Antonio Miraflores ────────────────────────────────────────
  {
    id: 'bag-sanantonio1-1',
    restaurantId: 'sanantonio-balboa',
    title: 'Bolsa de panadería — Surtido del día',
    category: 'panaderia',
    description:
      'Suele traer panes artesanales, empanadas y piezas de pastelería horneadas hoy.',
    dietTags: ['vegetariano'],
    allergens: ['gluten', 'lactosa', 'huevo'],
    originalPrice: 30.0,
    price: 9.9,
    quantity: 6,
    ...demoWindow('active', 120),
    image: img('1509440159596-0249088772ff'),
    kgFood: 0.9,
    kgCo2: 2.4,
  },
  {
    id: 'bag-sanantonio1-2',
    restaurantId: 'sanantonio-balboa',
    title: 'Bolsa de desayuno — Panes y jugo',
    category: 'desayuno',
    description:
      'Panes del día anterior perfectos para tostar, más un jugo o café para llevar.',
    dietTags: ['vegetariano'],
    allergens: ['gluten'],
    originalPrice: 18.0,
    price: 5.9,
    quantity: 3,
    ...demoWindow('past'),
    image: img('1517433670267-08bbd4be890f'),
    kgFood: 0.6,
    kgCo2: 1.6,
  },

  // ── San Antonio Magdalena ─────────────────────────────────────────
  {
    id: 'bag-sanantonio2-1',
    restaurantId: 'sanantonio-magdalena',
    title: 'Bolsa dulce — Tortas y postres',
    category: 'postres',
    description:
      'Porciones de tortas, milhojas y postres de vitrina del día. Ideal para compartir.',
    dietTags: ['vegetariano'],
    allergens: ['gluten', 'lactosa', 'huevo', 'frutos_secos'],
    originalPrice: 26.0,
    price: 8.9,
    quantity: 0,
    ...demoWindow('past'),
    image: img('1578985545062-69928b1d9587'),
    kgFood: 0.6,
    kgCo2: 1.6,
  },

  // ── Sama Casa Andina Premium ──────────────────────────────────────
  {
    id: 'bag-sama1-1',
    restaurantId: 'sama-la-paz',
    title: 'Bolsa del buffet — Cocina del hotel',
    category: 'almuerzo',
    description:
      'Suele traer un plato de fondo del buffet del día, ensalada y un postre del lobby café.',
    dietTags: [],
    allergens: ['gluten', 'lactosa'],
    originalPrice: 58.0,
    price: 19.9,
    quantity: 2,
    ...demoWindow('active'),
    image: img('1414235077428-338989a2e8c0'),
    kgFood: 1.2,
    kgCo2: 3.2,
  },

  // ── Sama Casa Andina Select ───────────────────────────────────────
  {
    id: 'bag-sama2-1',
    restaurantId: 'sama-san-antonio',
    title: 'Bolsa de desayuno buffet',
    category: 'desayuno',
    description:
      'Panes, frutas, yogur y repostería del desayuno buffet del hotel. Contenido variable.',
    dietTags: ['vegetariano'],
    allergens: ['gluten', 'lactosa'],
    originalPrice: 32.0,
    price: 10.9,
    quantity: 3,
    ...demoWindow('soon'),
    image: img('1567620905732-2d1ec7ab7445'),
    kgFood: 0.8,
    kgCo2: 2.1,
  },

  // ── Starbucks Plaza San Miguel ────────────────────────────────────
  {
    id: 'bag-starbucks-sm-1',
    restaurantId: 'starbucks-san-miguel',
    title: 'Bolsa de vitrina — Sándwiches y repostería',
    category: 'desayuno',
    description:
      'Sándwiches, wraps y muffins del mostrador. Contenido variable según lo disponible al cierre de la mañana.',
    dietTags: [],
    allergens: ['gluten', 'lactosa', 'huevo', 'frutos_secos'],
    originalPrice: 28.0,
    price: 9.9,
    quantity: 4,
    ...demoWindow('active', 120),
    image: img('1495474472287-4d71bcdd2085'),
    kgFood: 0.7,
    kgCo2: 1.9,
  },
  {
    id: 'bag-starbucks-sm-2',
    restaurantId: 'starbucks-san-miguel',
    title: 'Bolsa dulce — Repostería de tarde',
    category: 'postres',
    description:
      'Croissants, brownies y tortas de la vitrina que no se vendieron en el turno de la tarde.',
    dietTags: ['vegetariano'],
    allergens: ['gluten', 'lactosa', 'huevo'],
    originalPrice: 22.0,
    price: 7.9,
    quantity: 3,
    ...demoWindow('soon'),
    image: img('1488477181946-6428a0291777'),
    kgFood: 0.5,
    kgCo2: 1.3,
  },

  // ── Bembos Plaza San Miguel ───────────────────────────────────────
  {
    id: 'bag-bembos-sm-1',
    restaurantId: 'bembos-san-miguel',
    title: 'Bolsa sorpresa — Combos del día',
    category: 'almuerzo',
    description:
      'Hamburgesas, papas nativas y refrescos de los combos del mediodía que no llegaron a venderse.',
    dietTags: [],
    allergens: ['gluten', 'lactosa', 'huevo', 'soya'],
    originalPrice: 38.0,
    price: 12.9,
    quantity: 5,
    ...demoWindow('active'),
    image: img('1568901346375-23c9450c58cd'),
    kgFood: 1.1,
    kgCo2: 2.9,
  },
  {
    id: 'bag-bembos-sm-2',
    restaurantId: 'bembos-san-miguel',
    title: 'Bolsa noche — Cierre del food court',
    category: 'cena',
    description:
      'Lo mejor que queda al cierre: hamburguesas clásicas, aros de cebolla y postres del día.',
    dietTags: [],
    allergens: ['gluten', 'lactosa', 'soya'],
    originalPrice: 42.0,
    price: 14.9,
    quantity: 3,
    ...demoWindow('soon'),
    image: img('1544025162-d76694265947'),
    kgFood: 1.2,
    kgCo2: 3.1,
  },

  // ── La Lucha Sanguchería San Miguel ───────────────────────────────
  {
    id: 'bag-lalucha-sm-1',
    restaurantId: 'lalucha-san-miguel',
    title: 'Bolsa chicharrón — Sándwiches del turno',
    category: 'almuerzo',
    description:
      'Sándwiches de chicharrón, pollo o pavo con pan del horno. Contenido según lo disponible al cierre del almuerzo.',
    dietTags: [],
    allergens: ['gluten'],
    originalPrice: 35.0,
    price: 11.9,
    quantity: 4,
    ...demoWindow('active', 90),
    image: img('1504674900247-0877df9cc836'),
    kgFood: 0.9,
    kgCo2: 2.4,
  },
  {
    id: 'bag-lalucha-sm-2',
    restaurantId: 'lalucha-san-miguel',
    title: 'Bolsa panadería — Pan recién horneado',
    category: 'panaderia',
    description:
      'Pan de molde, ciabatta y baguettes sobrantes del turno de mañana. Perfectos para llevar a casa.',
    dietTags: ['vegetariano'],
    allergens: ['gluten'],
    originalPrice: 18.0,
    price: 5.9,
    quantity: 6,
    ...demoWindow('active', 180),
    image: img('1509440159596-0249088772ff'),
    kgFood: 0.6,
    kgCo2: 1.6,
  },

  // ── Panadería San Antonio San Miguel ──────────────────────────────
  {
    id: 'bag-sanantonio-sm-1',
    restaurantId: 'sanantonio-san-miguel',
    title: 'Bolsa surtida — Panadería del día',
    category: 'panaderia',
    description:
      'Mix de panes artesanales, empanadas y galletas elaboradas en el día. Contenido variable según el horno.',
    dietTags: ['vegetariano'],
    allergens: ['gluten', 'huevo', 'lactosa'],
    originalPrice: 24.0,
    price: 7.9,
    quantity: 5,
    ...demoWindow('active', 150),
    image: img('1517433670267-08bbd4be890f'),
    kgFood: 0.7,
    kgCo2: 1.8,
  },
  {
    id: 'bag-sanantonio-sm-2',
    restaurantId: 'sanantonio-san-miguel',
    title: 'Bolsa dulce — Tortas y repostería',
    category: 'postres',
    description:
      'Tortas de vitrina, alfajores y bizcochos del día que no se vendieron en el turno vespertino.',
    dietTags: ['vegetariano'],
    allergens: ['gluten', 'huevo', 'lactosa'],
    originalPrice: 30.0,
    price: 9.9,
    quantity: 2,
    ...demoWindow('soon'),
    image: img('1488477181946-6428a0291777'),
    kgFood: 0.6,
    kgCo2: 1.5,
  },
]

export const categoryLabels: Record<BagCategory, string> = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  cena: 'Cena',
  postres: 'Postres',
  panaderia: 'Panadería',
}

export const allergenLabels: Record<Allergen, string> = {
  gluten: 'Gluten',
  lactosa: 'Lactosa',
  huevo: 'Huevo',
  mariscos: 'Mariscos',
  pescado: 'Pescado',
  frutos_secos: 'Frutos secos',
  soya: 'Soya',
}

export const dietTagLabels: Record<DietTag, string> = {
  vegetariano: 'Vegetariano',
  vegano: 'Vegano',
  sin_gluten: 'Sin gluten',
  sin_lactosa: 'Sin lactosa',
}
