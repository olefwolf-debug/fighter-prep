// Lebensmittel-Liste und Filter: Der Code sortiert vorher aus, was nicht zu Ernährungsform,
// Unverträglichkeiten und Abneigungen passt. Die KI sieht nur den Rest (wie bei den Übungen).

import type { FighterProfile } from '@/types/profile';

import { FOODS } from './foods.generated';
import type { Allergen, Food, Origin } from './types';

export { FOODS };
export type { Allergen, Food } from './types';

export const FOOD_BY_ID: ReadonlyMap<string, Food> = new Map(FOODS.map((f) => [f.id, f]));

type Diet = NonNullable<FighterProfile['nutrition']['diet']>;

const VEGETARIAN: Origin[] = ['pflanzlich', 'milch', 'ei', 'honig'];
/** Erlaubte Herkunft je Ernährungsform. null = alles erlaubt. */
const DIET_ORIGINS: Record<Diet, Origin[] | null> = {
  omnivor: null,
  vegetarisch: VEGETARIAN,
  vegan: ['pflanzlich'],
  pescetarisch: [...VEGETARIAN, 'fisch', 'meeresfruechte'],
  halal: ['pflanzlich', 'milch', 'ei', 'honig', 'fisch', 'meeresfruechte', 'gefluegel', 'rind', 'lamm'],
  // Eigene Ernährungsform: kein fester Filter, die KI bekommt den Text als Vorgabe.
  andere: null,
};

/** Unverträglichkeiten aus dem Formular → Allergene der Liste. */
const INTOLERANCE_ALLERGENS: Record<string, Allergen[]> = {
  laktose: ['milch'],
  gluten: ['gluten'],
  nüsse: ['schalenfruechte'],
  erdnüsse: ['erdnuss'],
  ei: ['ei'],
  soja: ['soja'],
  fisch: ['fisch'],
  meeresfrüchte: ['krebstiere', 'weichtiere'],
  // Freitext-Einträge, die direkt einem Allergen entsprechen
  sellerie: ['sellerie'],
  senf: ['senf'],
  sesam: ['sesam'],
  lupine: ['lupine'],
  sulfite: ['sulfite'],
  schwefel: ['sulfite'],
  krebstiere: ['krebstiere'],
  weichtiere: ['weichtiere'],
  milch: ['milch'],
};

const norm = (s: string) => s.toLowerCase().normalize('NFC').trim();
/** Einfache Stammform für den Namensvergleich („Tomaten“ → „tomate“, „Pilze“ → „pilz“). */
const stem = (w: string) => w.replace(/(en|n|e|s)$/u, '');

/** Gleichbedeutende Wörter für Abneigungen (nur die häufigsten). */
const SYNONYMS: Record<string, string[]> = {
  pilz: ['champignon'],
  kohl: ['kohl', 'wirsing'],
};

/** Abneigungen, die eine ganze Herkunft meinen („kein Fisch“, „kein Fleisch“). */
const ORIGIN_TERMS: Record<string, Origin[]> = {
  fisch: ['fisch'],
  meeresfrücht: ['meeresfruechte'],
  fleisch: ['gefluegel', 'rind', 'schwein', 'lamm'],
  schwein: ['schwein'],
  schweinefleisch: ['schwein'],
  rind: ['rind'],
  rindfleisch: ['rind'],
  geflügel: ['gefluegel'],
};

/** Wörter aus einem Freitext (Komma, „und“, Zeilen). */
export function textTerms(text: string): string[] {
  return text
    .split(/[,;/\n]|\bund\b/u)
    .map((t) => norm(t))
    .filter((t) => t.length >= 3);
}

function nameMatches(food: Food, term: string): boolean {
  const name = norm(food.name);
  const s = stem(term);
  if ((ORIGIN_TERMS[term] ?? ORIGIN_TERMS[s] ?? []).includes(food.herkunft)) return true;
  if (s.length >= 3 && name.includes(s)) return true;
  return (SYNONYMS[s] ?? []).some((syn) => name.includes(syn));
}

export interface FoodFilterResult {
  foods: Food[];
  /** Ausgeschlossen, mit Grund (für Tests und die Anzeige). */
  excluded: { id: string; reason: string }[];
}

/** Welche Lebensmittel die KI für diese Person verwenden darf. */
export function foodsForProfile(nutrition: FighterProfile['nutrition']): FoodFilterResult {
  const origins = nutrition.diet ? DIET_ORIGINS[nutrition.diet] : null;
  const blocked = new Set<Allergen>();
  const freeTerms: string[] = [];
  for (const raw of nutrition.intolerances) {
    const key = norm(raw);
    const mapped = INTOLERANCE_ALLERGENS[key];
    if (mapped) mapped.forEach((a) => blocked.add(a));
    else freeTerms.push(...textTerms(raw));
  }
  const dislikeTerms = textTerms(nutrition.dislikes);

  const foods: Food[] = [];
  const excluded: FoodFilterResult['excluded'] = [];
  for (const f of FOODS) {
    if (origins && !origins.includes(f.herkunft)) {
      excluded.push({ id: f.id, reason: 'Ernährungsform' });
      continue;
    }
    const allergen = f.allergene.find((a) => blocked.has(a));
    if (allergen) {
      excluded.push({ id: f.id, reason: `Unverträglichkeit (${allergen})` });
      continue;
    }
    if (freeTerms.some((t) => nameMatches(f, t))) {
      excluded.push({ id: f.id, reason: 'Unverträglichkeit' });
      continue;
    }
    if (dislikeTerms.some((t) => nameMatches(f, t))) {
      excluded.push({ id: f.id, reason: 'Abneigung' });
      continue;
    }
    foods.push(f);
  }
  return { foods, excluded };
}

/** Nährwerte für eine Menge in Gramm. */
export function nutrientsFor(food: Food, grams: number) {
  const k = grams / 100;
  const p = food.pro100g;
  return { kcal: p.kcal * k, protein: p.protein * k, fett: p.fett * k, kh: p.kh * k, ballaststoffe: p.ballaststoffe * k };
}
