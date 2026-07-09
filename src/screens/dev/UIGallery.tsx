import { useState } from 'react'
import { Leaf, MapPin, Search, ShieldCheck, TriangleAlert } from 'lucide-react'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import Input from '../../components/ui/Input'
import BottomSheet from '../../components/ui/BottomSheet'
import TabBar from '../../components/ui/TabBar'

/** Temporary screen to review the design system. Not part of the final app. */
export default function UIGallery() {
  const [sheetOpen, setSheetOpen] = useState(false)

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-6 overflow-y-auto p-5">
        <section>
          <h1 className="font-display text-2xl font-extrabold text-brand-700">
            Design System — ReFood
          </h1>
          <p className="text-sm text-neutral-500">
            Galería temporal para revisión
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-400">
            Botones
          </h2>
          <div className="flex flex-wrap gap-2">
            <Button>Reservar bolsa</Button>
            <Button variant="secondary">Secundario</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Eliminar</Button>
            <Button disabled>Agotado</Button>
          </div>
          <Button fullWidth size="lg">
            <Leaf size={18} /> Rescatar por S/ 12.90
          </Button>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-400">
            Badges
          </h2>
          <div className="flex flex-wrap gap-2">
            <Badge variant="success">Disponible</Badge>
            <Badge variant="warning">Últimas unidades</Badge>
            <Badge variant="neutral">Agotado</Badge>
            <Badge variant="verified" icon={<ShieldCheck size={12} />}>
              Verificado DIGESA
            </Badge>
            <Badge variant="brand" icon={<Leaf size={12} />}>
              Vegetariano
            </Badge>
            <Badge variant="danger" icon={<TriangleAlert size={12} />}>
              Contiene gluten
            </Badge>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-400">
            Inputs
          </h2>
          <Input label="Correo electrónico" placeholder="hola@refood.pe" />
          <Input
            placeholder="Buscar restaurantes..."
            icon={<Search size={18} />}
          />
          <Input
            label="Teléfono"
            placeholder="999 999 999"
            error="Ingresa un número válido"
          />
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-400">
            Card
          </h2>
          <Card>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display font-extrabold">Tanta — San Isidro</h3>
                <p className="flex items-center gap-1 text-sm text-neutral-500">
                  <MapPin size={14} /> a 450 m · Recojo 8:30–9:30 p. m.
                </p>
              </div>
              <Badge variant="success">3 bolsas</Badge>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-sm text-neutral-400 line-through">S/ 45.00</span>
              <span className="font-display text-xl font-extrabold text-brand-700">
                S/ 15.90
              </span>
            </div>
          </Card>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-400">
            Bottom sheet
          </h2>
          <Button variant="secondary" onClick={() => setSheetOpen(true)}>
            Abrir bottom sheet
          </Button>
        </section>
      </div>

      <TabBar />

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filtros"
      >
        <p className="text-sm text-neutral-600">
          Así se verán los filtros y confirmaciones de compra: una hoja que sube
          desde abajo, como en una app nativa.
        </p>
        <Button fullWidth className="mt-4" onClick={() => setSheetOpen(false)}>
          Entendido
        </Button>
      </BottomSheet>
    </div>
  )
}
