import type { Order } from '../store/activity'

const ago = (minutes: number): string =>
  new Date(Date.now() - minutes * 60 * 1000).toISOString()

/**
 * Pedidos de demostración en estado "reserved" para cada grupo corporativo.
 * Los timestamps se generan al cargar el módulo para que relativeTime()
 * muestre valores realistas ("hace X min") durante la sesión de demo.
 */
export const mockPendingOrders: Order[] = [
  // ── Acurio Restaurantes ──────────────────────────────────────────────
  {
    id: 'RF-A7K2P',
    bagId: 'bag-tanta-1',
    restaurantId: 'tanta-san-isidro',
    quantity: 1,
    total: 15.9,
    paymentMethod: 'yape',
    status: 'reserved',
    createdAt: ago(4),
  },
  {
    id: 'RF-Q9M3N',
    bagId: 'bag-madamtusan-1',
    restaurantId: 'madamtusan-santa-cruz',
    quantity: 2,
    total: 33.8,
    paymentMethod: 'card',
    status: 'reserved',
    createdAt: ago(11),
  },
  {
    id: 'RF-B5X8R',
    bagId: 'bag-papachos-1',
    restaurantId: 'papachos-larcomar',
    quantity: 1,
    total: 17.9,
    paymentMethod: 'pickup',
    cashAmount: 20,
    status: 'reserved',
    createdAt: ago(23),
  },

  // ── Delosi ────────────────────────────────────────────────────────────
  {
    id: 'RF-D2K7L',
    bagId: 'bag-kfc-1',
    restaurantId: 'kfc-san-miguel',
    quantity: 2,
    total: 25.8,
    paymentMethod: 'plin',
    status: 'reserved',
    createdAt: ago(3),
  },
  {
    id: 'RF-N4P9Q',
    bagId: 'bag-starbucks-sm-1',
    restaurantId: 'starbucks-san-miguel',
    quantity: 1,
    total: 9.9,
    paymentMethod: 'yape',
    status: 'reserved',
    createdAt: ago(9),
  },
  {
    id: 'RF-H6M3T',
    bagId: 'bag-pizzahut-2',
    restaurantId: 'pizzahut-benavides',
    quantity: 1,
    total: 12.9,
    paymentMethod: 'pickup',
    cashAmount: 20,
    status: 'reserved',
    createdAt: ago(17),
  },

  // ── San Antonio ───────────────────────────────────────────────────────
  {
    id: 'RF-S3K8P',
    bagId: 'bag-sanantonio-sm-1',
    restaurantId: 'sanantonio-san-miguel',
    quantity: 1,
    total: 7.9,
    paymentMethod: 'yape',
    status: 'reserved',
    createdAt: ago(6),
  },
  {
    id: 'RF-W7N2Q',
    bagId: 'bag-sanantonio1-1',
    restaurantId: 'sanantonio-balboa',
    quantity: 2,
    total: 19.8,
    paymentMethod: 'card',
    status: 'reserved',
    createdAt: ago(14),
  },

  // ── Casa Andina ───────────────────────────────────────────────────────
  {
    id: 'RF-C5M9R',
    bagId: 'bag-sama1-1',
    restaurantId: 'sama-la-paz',
    quantity: 1,
    total: 19.9,
    paymentMethod: 'yape',
    status: 'reserved',
    createdAt: ago(5),
  },
  {
    id: 'RF-K3N7P',
    bagId: 'bag-sama2-1',
    restaurantId: 'sama-san-antonio',
    quantity: 2,
    total: 21.8,
    paymentMethod: 'pickup',
    cashAmount: 50,
    status: 'reserved',
    createdAt: ago(19),
  },

  // ── Intercorp Retail ──────────────────────────────────────────────────
  {
    id: 'RF-I4K9Q',
    bagId: 'bag-bembos-sm-1',
    restaurantId: 'bembos-san-miguel',
    quantity: 2,
    total: 25.8,
    paymentMethod: 'plin',
    status: 'reserved',
    createdAt: ago(7),
  },
  {
    id: 'RF-Z6M3N',
    bagId: 'bag-bembos-sm-2',
    restaurantId: 'bembos-san-miguel',
    quantity: 1,
    total: 14.9,
    paymentMethod: 'pickup',
    cashAmount: 20,
    status: 'reserved',
    createdAt: ago(21),
  },

  // ── La Lucha ──────────────────────────────────────────────────────────
  {
    id: 'RF-L7K4P',
    bagId: 'bag-lalucha-sm-1',
    restaurantId: 'lalucha-san-miguel',
    quantity: 1,
    total: 11.9,
    paymentMethod: 'yape',
    status: 'reserved',
    createdAt: ago(8),
  },
  {
    id: 'RF-Y3N8Q',
    bagId: 'bag-lalucha-sm-2',
    restaurantId: 'lalucha-san-miguel',
    quantity: 2,
    total: 11.8,
    paymentMethod: 'card',
    status: 'reserved',
    createdAt: ago(16),
  },
]
