import type { Bag } from '../data/types'
import { allergenLabels } from '../data/bags'

interface PrefsLike {
  diet: string[]
  allergensToAvoid: string[]
  favoriteCategories: string[]
}

export interface BagMatch {
  /** true si la bolsa no genera ninguna advertencia para el usuario */
  aligned: boolean
  /** Advertencias a mostrar como badges (ej. "Contiene gluten") */
  warnings: string[]
  /** true si además pertenece a una categoría favorita */
  favoriteCategory: boolean
}

/**
 * Evalúa una bolsa contra las preferencias del usuario. Las bolsas no
 * alineadas siguen siendo visibles, pero con alertas claras (decisión de
 * diseño: informar sin restringir).
 */
export function matchBag(bag: Bag, prefs: PrefsLike): BagMatch {
  const warnings: string[] = []

  for (const allergen of bag.allergens) {
    if (prefs.allergensToAvoid.includes(allergen)) {
      warnings.push(`Contiene ${allergenLabels[allergen].toLowerCase()}`)
    }
  }

  const wantsVegan = prefs.diet.includes('vegano')
  const wantsVegetarian = prefs.diet.includes('vegetariano')
  if (wantsVegan && !bag.dietTags.includes('vegano')) {
    warnings.push('No apto para veganos')
  } else if (
    wantsVegetarian &&
    !bag.dietTags.includes('vegetariano') &&
    !bag.dietTags.includes('vegano')
  ) {
    warnings.push('No apto para vegetarianos')
  }
  if (prefs.diet.includes('sin_gluten') && bag.allergens.includes('gluten')) {
    if (!warnings.some((w) => w.includes('gluten'))) warnings.push('Contiene gluten')
  }
  if (prefs.diet.includes('sin_lactosa') && bag.allergens.includes('lactosa')) {
    if (!warnings.some((w) => w.includes('lactosa'))) warnings.push('Contiene lactosa')
  }

  return {
    aligned: warnings.length === 0,
    warnings,
    favoriteCategory: prefs.favoriteCategories.includes(bag.category),
  }
}
