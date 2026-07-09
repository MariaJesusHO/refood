/** Reclamos de demostración para la bandeja del comercio (US4). */
export interface MockComplaint {
  id: string
  restaurantId: string
  userName: string
  orderCode: string
  date: string
  text: string
  photoName?: string
}

export const mockComplaints: MockComplaint[] = [
  {
    id: 'comp-1',
    restaurantId: 'tanta-san-isidro',
    userName: 'Renato V.',
    orderCode: 'RF-Q2M8T',
    date: '2026-07-07',
    text: 'La bolsa criolla vino sin la empanada que suele incluir y el arroz estaba frío. Adjunto foto del contenido.',
    photoName: 'IMG_2031.jpg',
  },
  {
    id: 'comp-2',
    restaurantId: 'kfc-san-miguel',
    userName: 'Ana C.',
    orderCode: 'RF-H7K2P',
    date: '2026-07-06',
    text: 'Reservé 2 bolsas y solo me entregaron una. El personal no encontraba mi segundo código.',
  },
  {
    id: 'comp-3',
    restaurantId: 'sanantonio-balboa',
    userName: 'Luis M.',
    orderCode: 'RF-D4N9W',
    date: '2026-07-05',
    text: 'Uno de los panes de la bolsa surtida estaba duro, parecía de más de un día. El resto todo bien.',
    photoName: 'foto_pan.jpg',
  },
  {
    id: 'comp-4',
    restaurantId: 'sama-la-paz',
    userName: 'Carmen R.',
    orderCode: 'RF-Z3X7B',
    date: '2026-07-04',
    text: 'El postre del buffet llegó aplastado dentro de la bolsa. Sugiero separar los dulces en otro empaque.',
    photoName: 'postre.jpg',
  },
]
