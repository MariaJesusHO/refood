import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useSession } from '../../store/session'
import { Leaf, ShieldAlert, Sparkles } from 'lucide-react'
import ScreenHeader from '../../components/ui/ScreenHeader'
import Chip from '../../components/ui/Chip'
import Button from '../../components/ui/Button'
import { usePrefs } from '../../store/prefs'
import {
  allergenLabels,
  categoryLabels,
  dietTagLabels,
} from '../../data/bags'
import type { Allergen, BagCategory, DietTag } from '../../data/types'

const dietOptions = Object.keys(dietTagLabels) as DietTag[]
const allergenOptions = Object.keys(allergenLabels) as Allergen[]
const categoryOptions = Object.keys(categoryLabels) as BagCategory[]

export default function PreferencesScreen() {
  const user = useSession((s) => s.user)
  const prefs = usePrefs()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  /** setup=1: pantalla mostrada justo después del onboarding */
  const isSetup = params.get('setup') === '1'

  if (!user) return <Navigate to="/auth" replace />

  return (
    <div className="flex min-h-full flex-col">
      {isSetup ? (
        <div className="px-5 pb-2 pt-8">
          <h1 className="font-display text-2xl font-extrabold text-brand-800">
            Cuéntanos tus preferencias
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Priorizaremos las bolsas que van contigo y te alertaremos sobre las
            que no. Puedes cambiarlas cuando quieras desde tu perfil.
          </p>
        </div>
      ) : (
        <ScreenHeader title="Preferencias de comida" back />
      )}

      <div className="flex-1 space-y-6 p-5 pt-3">
        <section>
          <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-neutral-700">
            <Leaf size={16} className="text-brand-600" /> Tipo de alimentación
          </h2>
          <div className="flex flex-wrap gap-2">
            {dietOptions.map((tag) => (
              <Chip
                key={tag}
                selected={prefs.diet.includes(tag)}
                onToggle={() => prefs.toggleDiet(tag)}
              >
                {dietTagLabels[tag]}
              </Chip>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-neutral-700">
            <ShieldAlert size={16} className="text-red-500" /> Alérgenos a evitar
          </h2>
          <p className="mb-2 text-xs text-neutral-400">
            Las bolsas que los contengan se mostrarán con una alerta, nunca
            ocultas.
          </p>
          <div className="flex flex-wrap gap-2">
            {allergenOptions.map((a) => (
              <Chip
                key={a}
                selected={prefs.allergensToAvoid.includes(a)}
                onToggle={() => prefs.toggleAllergen(a)}
              >
                {allergenLabels[a]}
              </Chip>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-neutral-700">
            <Sparkles size={16} className="text-accent-500" /> Categorías
            favoritas
          </h2>
          <div className="flex flex-wrap gap-2">
            {categoryOptions.map((c) => (
              <Chip
                key={c}
                selected={prefs.favoriteCategories.includes(c)}
                onToggle={() => prefs.toggleCategory(c)}
              >
                {categoryLabels[c]}
              </Chip>
            ))}
          </div>
        </section>
      </div>

      {isSetup && (
        <div className="p-5 pb-8">
          <Button fullWidth size="lg" onClick={() => navigate('/', { replace: true })}>
            Guardar y explorar
          </Button>
          <button
            type="button"
            onClick={() => navigate('/', { replace: true })}
            className="mt-3 w-full text-center text-sm font-semibold text-neutral-400"
          >
            Prefiero configurarlo después
          </button>
        </div>
      )}
    </div>
  )
}
