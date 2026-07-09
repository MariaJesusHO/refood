import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BrainCircuit,
  Clock,
  Percent,
  PiggyBank,
  Sparkles,
  TrendingUp,
  Wind,
} from 'lucide-react'
import { restaurants } from '../../data/restaurants'
import { forecastBranch } from '../../lib/prediction'
import { useBusiness } from '../../store/business'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Chip from '../../components/ui/Chip'

export default function PredictionScreen() {
  const account = useBusiness((s) => s.account)!
  const navigate = useNavigate()
  const branches = restaurants.filter((r) => r.group === account)
  const [branchId, setBranchId] = useState(branches[0].id)

  const branch = branches.find((r) => r.id === branchId)!
  const forecast = forecastBranch(branch)
  const maxBar = Math.max(...forecast.days.map((d) => d.predicted + d.margin))

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-neutral-900">
            <BrainCircuit size={24} className="text-brand-600" />
            Predicción de merma
          </h1>
          <p className="text-sm text-neutral-500">
            El modelo aprende de tus ventas, clima y calendario para anticipar
            cuánto excedente tendrás y cuándo publicarlo.
          </p>
        </div>
        <Badge variant="verified" icon={<Sparkles size={12} />}>
          Modelo simulado (demo) · precisión {forecast.accuracy}%
        </Badge>
      </header>

      <div className="flex flex-wrap gap-2">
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

      {/* Pronóstico semanal */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display font-extrabold text-neutral-900">
            Excedente previsto · próximos 7 días
          </h2>
          <span className="text-sm text-neutral-500">
            ~{forecast.weekTotal} bolsas esta semana
          </span>
        </div>
        <div className="flex h-44 gap-3">
          {forecast.days.map((d) => (
            <div key={d.day} className="flex h-full flex-1 flex-col items-center gap-1">
              <span
                className={`text-xs font-bold ${d.isPeak ? 'text-amber-600' : 'text-neutral-600'}`}
              >
                {d.predicted}
                <span className="font-normal text-neutral-300"> ±{d.margin}</span>
              </span>
              {/* Banda de confianza detrás de la barra */}
              <div className="relative flex w-full flex-1 items-end justify-center">
                <div
                  className="absolute bottom-0 w-full rounded-t-xl bg-brand-100"
                  style={{ height: `${((d.predicted + d.margin) / maxBar) * 100}%` }}
                />
                <div
                  className={`relative w-2/3 rounded-t-xl ${d.isPeak ? 'bg-amber-400' : 'bg-brand-500'}`}
                  style={{ height: `${(d.predicted / maxBar) * 100}%` }}
                />
              </div>
              <span
                className={`text-xs ${d.isPeak ? 'font-bold text-amber-600' : 'text-neutral-400'}`}
              >
                {d.day}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-neutral-400">
          Barra sólida: predicción central. Banda clara: intervalo de
          confianza. El pico de merma se espera el{' '}
          <b className="text-amber-600">{forecast.peakDay}</b>.
        </p>
      </Card>

      {/* Recomendación accionable */}
      <Card className="border-2 border-brand-200">
        <h2 className="flex items-center gap-2 font-display font-extrabold text-neutral-900">
          <Sparkles size={17} className="text-brand-600" />
          Recomendación para {branch.name} · {branch.branch}
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-neutral-50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500">
              <Clock size={13} /> Publica a las
            </p>
            <p className="font-display text-xl font-extrabold text-neutral-900">
              {forecast.suggestedTime}
            </p>
            <p className="text-xs text-neutral-400">
              antes del cierre, cuando ya conoces tu merma real
            </p>
          </div>
          <div className="rounded-2xl bg-neutral-50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500">
              <Percent size={13} /> Descuento sugerido
            </p>
            <p className="font-display text-xl font-extrabold text-neutral-900">
              {forecast.suggestedDiscount}%
            </p>
            <p className="text-xs text-neutral-400">
              maximiza la probabilidad de rescate total
            </p>
          </div>
          <div className="rounded-2xl bg-neutral-50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500">
              <TrendingUp size={13} /> Pico: {forecast.peakDay}
            </p>
            <p className="font-display text-xl font-extrabold text-neutral-900">
              +{Math.round(
                (forecast.days.find((d) => d.isPeak)!.predicted /
                  (forecast.weekTotal / 7) -
                  1) *
                  100,
              )}%
            </p>
            <p className="text-xs text-neutral-400">
              sobre tu merma promedio: prepara más bolsas ese día
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-50 p-4">
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-sm font-bold text-brand-800">
              <PiggyBank size={16} /> Si publicas lo sugerido esta semana:
            </p>
            <p className="text-sm text-brand-700">
              recuperarías <b>~S/ {forecast.recoverable.toFixed(0)}</b> de
              merma y evitarías{' '}
              <b className="inline-flex items-center gap-1">
                {forecast.kgCo2Avoidable.toFixed(0)} kg de CO₂
                <Wind size={13} />
              </b>
            </p>
          </div>
          <Button onClick={() => navigate('/negocios/bolsas')}>
            Publicar bolsas ahora
          </Button>
        </div>
      </Card>

      <p className="text-xs text-neutral-400">
        Nota del prototipo: las predicciones son simuladas con fines de
        demostración. En producción, el modelo se entrenaría con el histórico
        real de ventas y mermas de cada local (propuesta SaaS corporativo,
        sección 1.3.1 del informe).
      </p>
    </div>
  )
}
