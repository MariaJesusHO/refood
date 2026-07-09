import { useState } from 'react'
import { Building2, Leaf } from 'lucide-react'
import { restaurants } from '../../data/restaurants'
import { useBusiness } from '../../store/business'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

const groups = [...new Set(restaurants.map((r) => r.group))].map((group) => ({
  group,
  branches: restaurants.filter((r) => r.group === group).length,
}))

export default function BusinessLogin() {
  const signIn = useBusiness((s) => s.signIn)
  const [selected, setSelected] = useState(groups[0].group)
  const [email, setEmail] = useState('')

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-700 to-brand-900 p-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-3xl bg-brand-600 text-white">
            <Leaf size={26} />
          </span>
          <h1 className="font-display text-2xl font-extrabold text-neutral-900">
            ReFood Negocios
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Gestiona tus bolsas sorpresa, valida recojos y mide tu impacto.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-sm font-semibold text-neutral-700">
              Cuenta corporativa (demo)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {groups.map(({ group, branches }) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setSelected(group)}
                  className={`rounded-2xl border-2 p-3 text-left transition-colors ${
                    selected === group
                      ? 'border-brand-600 bg-brand-50'
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  <Building2 size={16} className="mb-1 text-brand-600" />
                  <p className="text-sm font-bold leading-tight text-neutral-800">
                    {group}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {branches} {branches === 1 ? 'local' : 'locales'}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Correo corporativo"
            placeholder={`admin@${selected.toLowerCase().replace(/\s+/g, '')}.pe`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input type="password" label="Contraseña" placeholder="••••••••" />

          <Button fullWidth size="lg" onClick={() => signIn(selected)}>
            Ingresar al panel
          </Button>
          <p className="text-center text-xs text-neutral-400">
            Prototipo académico: acceso simulado, sin datos reales.
          </p>
        </div>
      </div>
    </div>
  )
}
