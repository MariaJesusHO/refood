import { useMemo, useState } from 'react'
import { Download, Leaf, PiggyBank, ShoppingBag, Wind } from 'lucide-react'
import { restaurants } from '../../data/restaurants'
import { useActivity } from '../../store/activity'
import { useBusiness } from '../../store/business'
import { useCatalog } from '../../lib/catalog'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Chip from '../../components/ui/Chip'

/** Ventas históricas simuladas (línea base determinística por local). */
function baseline(reviewCount: number) {
  const sold = 18 + (reviewCount % 27)
  return {
    sold,
    revenue: sold * 13.5,
    kgFood: sold * 0.9,
    kgCo2: sold * 2.4,
  }
}

const weekdays = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

export default function DashboardScreen() {
  const account = useBusiness((s) => s.account)!
  const orders = useActivity((s) => s.orders)
  const catalog = useCatalog()
  const branches = restaurants.filter((r) => r.group === account)
  const [branchId, setBranchId] = useState<string>('all')

  const rows = useMemo(
    () =>
      branches.map((r) => {
        const base = baseline(r.reviewCount)
        const sessionOrders = orders.filter((o) => o.restaurantId === r.id)
        const sessionSold = sessionOrders.reduce((s, o) => s + o.quantity, 0)
        const sessionRevenue = sessionOrders.reduce((s, o) => s + o.total, 0)
        const sessionKg = sessionOrders.reduce((s, o) => {
          const bag = catalog.find((b) => b.id === o.bagId)
          return s + (bag ? bag.kgFood * o.quantity : 0)
        }, 0)
        const sessionCo2 = sessionOrders.reduce((s, o) => {
          const bag = catalog.find((b) => b.id === o.bagId)
          return s + (bag ? bag.kgCo2 * o.quantity : 0)
        }, 0)
        return {
          restaurant: r,
          sold: base.sold + sessionSold,
          revenue: base.revenue + sessionRevenue,
          kgFood: base.kgFood + sessionKg,
          kgCo2: base.kgCo2 + sessionCo2,
        }
      }),
    [branches, orders, catalog],
  )

  const visible = branchId === 'all' ? rows : rows.filter((x) => x.restaurant.id === branchId)
  const totals = visible.reduce(
    (acc, x) => ({
      sold: acc.sold + x.sold,
      revenue: acc.revenue + x.revenue,
      kgFood: acc.kgFood + x.kgFood,
      kgCo2: acc.kgCo2 + x.kgCo2,
    }),
    { sold: 0, revenue: 0, kgFood: 0, kgCo2: 0 },
  )

  // Distribución semanal simulada para el gráfico de barras
  const weekly = weekdays.map((day, i) => ({
    day,
    value: Math.round(totals.sold * [0.1, 0.11, 0.12, 0.14, 0.2, 0.19, 0.14][i]),
  }))
  const maxWeekly = Math.max(...weekly.map((w) => w.value), 1)

  const exportCsv = () => {
    const header = 'Sede;Distrito;Bolsas vendidas;Ingresos (S/);Comida salvada (kg);CO2 evitado (kg)\n'
    const lines = visible
      .map(
        (x) =>
          `${x.restaurant.name} ${x.restaurant.branch};${x.restaurant.district};${x.sold};${x.revenue.toFixed(2)};${x.kgFood.toFixed(1)};${x.kgCo2.toFixed(1)}`,
      )
      .join('\n')
    const blob = new Blob([`﻿${header}${lines}`], {
      type: 'text/csv;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `refood-reporte-${account.toLowerCase().replace(/\s+/g, '-')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const stats = [
    {
      label: 'Bolsas vendidas (30 días)',
      value: String(totals.sold),
      icon: ShoppingBag,
      color: 'bg-brand-50 text-brand-700',
    },
    {
      label: 'Ingresos recuperados',
      value: `S/ ${totals.revenue.toFixed(0)}`,
      icon: PiggyBank,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Comida salvada',
      value: `${totals.kgFood.toFixed(0)} kg`,
      icon: Leaf,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'CO₂ evitado',
      value: `${totals.kgCo2.toFixed(0)} kg`,
      icon: Wind,
      color: 'bg-sky-50 text-sky-700',
    },
  ]

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-neutral-900">
            Panel corporativo
          </h1>
          <p className="text-sm text-neutral-500">
            {account} · {branches.length}{' '}
            {branches.length === 1 ? 'local afiliado' : 'locales afiliados'}
          </p>
        </div>
        <Button variant="outline" onClick={exportCsv}>
          <Download size={16} /> Exportar Excel (CSV)
        </Button>
      </header>

      {/* Filtro por sede (US5) */}
      <div className="flex flex-wrap gap-2">
        <Chip selected={branchId === 'all'} onToggle={() => setBranchId('all')}>
          Todas las sedes
        </Chip>
        {branches.map((r) => (
          <Chip
            key={r.id}
            selected={branchId === r.id}
            onToggle={() => setBranchId(r.id)}
          >
            {r.name} · {r.branch}
          </Chip>
        ))}
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <span className={`mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl ${color}`}>
              <Icon size={17} />
            </span>
            <p className="font-display text-2xl font-extrabold text-neutral-900">
              {value}
            </p>
            <p className="text-xs text-neutral-500">{label}</p>
          </Card>
        ))}
      </div>

      {/* Gráfico semanal */}
      <Card>
        <h2 className="mb-3 font-display font-extrabold text-neutral-900">
          Bolsas vendidas por día (última semana)
        </h2>
        <div className="flex h-36 gap-3">
          {weekly.map(({ day, value }) => (
            <div key={day} className="flex h-full flex-1 flex-col items-center gap-1">
              <span className="text-xs font-bold text-neutral-600">{value}</span>
              <div className="flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t-xl bg-brand-500"
                  style={{ height: `${(value / maxWeekly) * 100}%` }}
                />
              </div>
              <span className="text-xs text-neutral-400">{day}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Tabla por sede */}
      <Card padded={false}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-100 text-left text-xs uppercase tracking-wide text-neutral-400">
              <th className="px-4 py-3">Sede</th>
              <th className="px-4 py-3">Bolsas</th>
              <th className="px-4 py-3">Ingresos</th>
              <th className="px-4 py-3">Comida salvada</th>
              <th className="px-4 py-3">CO₂ evitado</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <tr
                key={x.restaurant.id}
                className="border-b border-neutral-50 last:border-0"
              >
                <td className="px-4 py-3">
                  <p className="font-bold text-neutral-800">
                    {x.restaurant.name} · {x.restaurant.branch}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {x.restaurant.district}
                  </p>
                </td>
                <td className="px-4 py-3 font-semibold">{x.sold}</td>
                <td className="px-4 py-3">S/ {x.revenue.toFixed(0)}</td>
                <td className="px-4 py-3">{x.kgFood.toFixed(1)} kg</td>
                <td className="px-4 py-3">{x.kgCo2.toFixed(1)} kg</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
