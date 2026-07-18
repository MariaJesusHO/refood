import { HeartHandshake, Leaf } from 'lucide-react'
import { restaurants } from '../../data/restaurants'
import { useCatalog } from '../../lib/catalog'
import { pickupStatus } from '../../lib/pickup'
import { withRemaining } from '../../lib/orders'
import { useActivity } from '../../store/activity'
import { useBusiness } from '../../store/business'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'

/** Módulo de Donación Express: excedente no vendido → ollas comunes aliadas. */
export default function DonationsScreen() {
  const account = useBusiness((s) => s.account)!
  const donations = useBusiness((s) => s.donations)
  const donate = useBusiness((s) => s.donate)
  const orders = useActivity((s) => s.orders)
  const catalog = useCatalog()
  const branches = restaurants.filter((r) => r.group === account)
  const branchIds = new Set(branches.map((r) => r.id))

  // Candidatas a donación: ventana cerrada y con unidades sin vender
  const candidates = catalog
    .filter((b) => branchIds.has(b.restaurantId))
    .map((b) => withRemaining(b, orders))
    .filter((b) => pickupStatus(b) === 'expired' && b.quantity > 0)

  const donatedKg = donations.reduce((sum, id) => {
    const bag = catalog.find((b) => b.id === id)
    return sum + (bag ? bag.kgFood * bag.quantity : 0)
  }, 0)

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="font-display text-2xl font-extrabold text-neutral-900">
          Donación express
        </h1>
        <p className="text-sm text-neutral-500">
          Lo que no se vendió hoy puede alimentar a alguien mañana: dona el
          excedente a ollas comunes aliadas y suma a tu reporte de impacto.
        </p>
      </header>

      <div className="rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white">
        <p className="flex items-center gap-2 font-display text-lg font-extrabold">
          <HeartHandshake size={20} /> {donatedKg.toFixed(1)} kg donados hoy
        </p>
        <p className="mt-1 text-sm text-brand-100">
          Aliados: Olla Común "Manos Unidas" (Surquillo) · Comedor "Santa
          Rosa" (San Miguel) · Red de Ollas de Lima
        </p>
      </div>

      {candidates.length === 0 ? (
        <Card className="py-10 text-center text-sm text-neutral-500">
          <Leaf size={22} className="mx-auto mb-2 text-brand-500" />
          No hay excedentes por donar en este momento. Las bolsas con ventana
          de recojo cerrada y stock sin vender aparecerán aquí.
        </Card>
      ) : (
        candidates.map((bag) => {
          const r = restaurants.find((x) => x.id === bag.restaurantId)!
          const donated = donations.includes(bag.id)
          return (
            <Card key={bag.id} className="flex items-center gap-4">
              <img
                src={bag.image}
                alt={bag.title}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-neutral-900">{bag.title}</p>
                <p className="text-xs text-neutral-500">
                  {r.name} · {r.branch} — {bag.quantity} und. sin vender (~
                  {(bag.kgFood * bag.quantity).toFixed(1)} kg)
                </p>
                <Badge variant="neutral" className="mt-1">
                  Ventana cerrada
                </Badge>
              </div>
              {donated ? (
                <Badge variant="success">Donado <span aria-hidden="true">💚</span></Badge>
              ) : (
                <Button size="sm" onClick={() => donate(bag.id)}>
                  Donar
                </Button>
              )}
            </Card>
          )
        })
      )}
    </div>
  )
}
