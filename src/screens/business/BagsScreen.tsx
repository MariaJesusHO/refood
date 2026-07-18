import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Clock, Minus, Plus, PlusCircle } from 'lucide-react'
import { restaurants } from '../../data/restaurants'
import {
  allergenLabels,
  categoryLabels,
  dietTagLabels,
} from '../../data/bags'
import type { Allergen, Bag, BagCategory, DietTag } from '../../data/types'
import { useCatalog } from '../../lib/catalog'
import { formatWindow, pickupStatus } from '../../lib/pickup'
import { withRemaining } from '../../lib/orders'
import { useActivity } from '../../store/activity'
import { useBusiness } from '../../store/business'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Chip from '../../components/ui/Chip'
import Input from '../../components/ui/Input'

const categoryImages: Record<BagCategory, string> = {
  desayuno: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=80&auto=format&fit=crop',
  almuerzo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80&auto=format&fit=crop',
  cena: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80&auto=format&fit=crop',
  postres: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80&auto=format&fit=crop',
  panaderia: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&q=80&auto=format&fit=crop',
}

export default function BagsScreen() {
  const account = useBusiness((s) => s.account)!
  const adjustQty = useBusiness((s) => s.adjustQty)
  const publishBag = useBusiness((s) => s.publishBag)
  const orders = useActivity((s) => s.orders)
  const catalog = useCatalog()
  const branches = restaurants.filter((r) => r.group === account)

  const [formOpen, setFormOpen] = useState(false)
  const [published, setPublished] = useState<string | null>(null)
  const [branchId, setBranchId] = useState(branches[0].id)
  const [title, setTitle] = useState('Bolsa sorpresa del día')
  const [category, setCategory] = useState<BagCategory>('cena')
  const [originalPrice, setOriginalPrice] = useState('40')
  const [price, setPrice] = useState('14')
  const [quantity, setQuantity] = useState(4)
  const [start, setStart] = useState('20:00')
  const [end, setEnd] = useState('21:30')
  const [dietTags, setDietTags] = useState<DietTag[]>([])
  const [allergens, setAllergens] = useState<Allergen[]>(['gluten'])
  const [variableOk, setVariableOk] = useState(false)

  const toggle = <T,>(list: T[], item: T, set: (v: T[]) => void) =>
    set(list.includes(item) ? list.filter((x) => x !== item) : [...list, item])

  const canPublish =
    title.trim().length >= 4 &&
    Number(price) > 0 &&
    Number(originalPrice) > Number(price) &&
    quantity > 0 &&
    variableOk

  const publish = () => {
    const bag: Bag = {
      id: `custom-${crypto.randomUUID().slice(0, 8)}`,
      restaurantId: branchId,
      title: title.trim(),
      category,
      description:
        'Bolsa publicada hoy por el comercio. Contenido variable según los excedentes del día.',
      dietTags,
      allergens,
      originalPrice: Number(originalPrice),
      price: Number(price),
      quantity,
      pickupStart: start,
      pickupEnd: end,
      image: categoryImages[category],
      kgFood: 1.0,
      kgCo2: 2.7,
    }
    publishBag(bag)
    setFormOpen(false)
    setVariableOk(false)
    setTitle('Bolsa sorpresa del día')
    setPublished(bag.title)
    setTimeout(() => setPublished(null), 4000)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-neutral-900">
            Bolsas de hoy
          </h1>
          <p className="text-sm text-neutral-500">
            Ajusta el stock con +/− en segundos o publica una bolsa nueva.
          </p>
        </div>
        <Button onClick={() => setFormOpen((v) => !v)}>
          <PlusCircle size={16} />
          {formOpen ? 'Cerrar formulario' : 'Publicar bolsa'}
        </Button>
      </header>

      {/* Confirmación de publicación */}
      <AnimatePresence>
        {published && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800"
          >
            <CheckCircle2 size={18} className="shrink-0 text-brand-600" />
            «{published}» publicada — ya aparece en la app para los usuarios.
          </motion.div>
        )}
      </AnimatePresence>

      {/* Publicación rápida (US6 + US7) */}
      {formOpen && (
        <Card className="space-y-4 border-2 border-brand-200">
          <h2 className="font-display font-extrabold text-neutral-900">
            Nueva bolsa sorpresa
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm font-semibold text-neutral-700">
              Sede
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="h-12 rounded-2xl border border-neutral-200 bg-white px-3 text-[15px] font-normal outline-none focus:border-brand-500"
              >
                {branches.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} · {r.branch}
                  </option>
                ))}
              </select>
            </label>
            <Input
              label="Título"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <label className="flex flex-col gap-1.5 text-sm font-semibold text-neutral-700">
              Categoría
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BagCategory)}
                className="h-12 rounded-2xl border border-neutral-200 bg-white px-3 text-[15px] font-normal outline-none focus:border-brand-500"
              >
                {(Object.keys(categoryLabels) as BagCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {categoryLabels[c]}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Precio original"
                type="number"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
              />
              <Input
                label="Precio rescate"
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Recojo desde"
                type="time"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
              <Input
                label="Recojo hasta"
                type="time"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5 text-sm font-semibold text-neutral-700">
              Cantidad
              <div className="flex h-12 items-center gap-4 rounded-2xl border border-neutral-200 bg-white px-3">
                <button
                  type="button"
                  aria-label="Menos"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => q - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 disabled:opacity-30"
                >
                  <Minus size={15} />
                </button>
                <span className="w-6 text-center font-display text-lg font-extrabold">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Más"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>
          </div>

          {/* Etiquetado obligatorio (US6) */}
          <div>
            <p className="mb-1.5 text-sm font-semibold text-neutral-700">
              Etiquetas de dieta
            </p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(dietTagLabels) as DietTag[]).map((t) => (
                <Chip
                  key={t}
                  selected={dietTags.includes(t)}
                  onToggle={() => toggle(dietTags, t, setDietTags)}
                >
                  {dietTagLabels[t]}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-sm font-semibold text-neutral-700">
              Alérgenos presentes (obligatorio marcar los que apliquen)
            </p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(allergenLabels) as Allergen[]).map((a) => (
                <Chip
                  key={a}
                  selected={allergens.includes(a)}
                  onToggle={() => toggle(allergens, a, setAllergens)}
                >
                  {allergenLabels[a]}
                </Chip>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-800">
            <input
              type="checkbox"
              checked={variableOk}
              onChange={(e) => setVariableOk(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-brand-600"
            />
            Confirmo que la bolsa se publicará con la advertencia de{' '}
            <b>contenido variable</b> y que los productos cumplen los
            estándares de inocuidad (DIGESA).
          </label>

          <Button fullWidth size="lg" disabled={!canPublish} onClick={publish}>
            Publicar bolsa · aparece al instante en la app
          </Button>
        </Card>
      )}

      {/* Inventario por sede */}
      {branches.map((r) => {
        const branchBags = catalog
          .filter((b) => b.restaurantId === r.id)
          .map((b) => withRemaining(b, orders))
        return (
          <section key={r.id} className="space-y-3">
            <h2 className="font-display text-lg font-extrabold text-neutral-800">
              {r.name} · {r.branch}
            </h2>
            {branchBags.map((bag) => {
              const status = pickupStatus(bag)
              return (
                <Card key={bag.id} className="flex items-center gap-4">
                  <img
                    src={bag.image}
                    alt={bag.title}
                    className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-neutral-900">{bag.title}</p>
                    <p className="flex items-center gap-1 text-xs text-neutral-500">
                      {categoryLabels[bag.category]} ·{' '}
                      <Clock size={11} /> {formatWindow(bag)} · S/{' '}
                      {bag.price.toFixed(2)}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {status === 'expired' ? (
                        <Badge variant="neutral">Ventana cerrada (US3)</Badge>
                      ) : bag.quantity === 0 ? (
                        <Badge variant="neutral">Agotado</Badge>
                      ) : (
                        <Badge variant="success">En venta</Badge>
                      )}
                      {bag.id.startsWith('custom-') && (
                        <Badge variant="brand">Publicada hoy</Badge>
                      )}
                    </div>
                  </div>
                  {/* Stock rápido +/− (US7) */}
                  <div className="flex shrink-0 items-center gap-3">
                    <button
                      type="button"
                      aria-label="Quitar una unidad"
                      disabled={bag.quantity <= 0}
                      onClick={() => adjustQty(bag.id, -1)}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 disabled:opacity-30"
                    >
                      <Minus size={17} />
                    </button>
                    <span className="w-8 text-center font-display text-xl font-extrabold">
                      {bag.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Agregar una unidad"
                      onClick={() => adjustQty(bag.id, 1)}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white"
                    >
                      <Plus size={17} />
                    </button>
                  </div>
                </Card>
              )
            })}
          </section>
        )
      })}
    </div>
  )
}
