// Lebensmittel-Liste und Filter: Der Code sortiert vorher aus, was nicht zu Ernährungsform,
// Unverträglichkeiten und Abneigungen passt. Die KI sieht nur den Rest (wie bei den Übungen).

import { translate } from '@/i18n';
import type { FighterProfile } from '@/types/profile';

import { FOODS } from './foods.generated';
import type { Allergen, Food, Origin } from './types';

export { FOODS };
export type { Allergen, Food } from './types';

export const FOOD_BY_ID: ReadonlyMap<string, Food> = new Map(FOODS.map((f) => [f.id, f]));

type Diet = NonNullable<FighterProfile['nutrition']['diet']>;

const SEAFOOD_ALLERGENS: Allergen[] = ['fisch', 'krebstiere', 'weichtiere'];
const ANIMAL_ALLERGENS: Allergen[] = [...SEAFOOD_ALLERGENS, 'ei', 'milch'];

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
/** Für Vergleiche: Umlaute vereinheitlichen, damit „Erdnuss“ auch „Erdnüsse“ trifft. */
const fold = (s: string) =>
  norm(s).replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/**
 * Freitext-Unverträglichkeiten → Allergene (Prüfbericht 5.6, F1). Kommt eines der Wörter im Eintrag vor,
 * wird das Allergen gesperrt. Lieber einmal zu viel aussortieren als eine allergische Reaktion riskieren.
 */
const ALLERGEN_KEYWORDS: [(string | RegExp)[], Allergen[]][] = [
  [['erdnus'], ['erdnuss']],
  [['nuss', 'nuess', 'mandel', 'cashew', 'pistazie', 'macadamia', 'pekan', 'walnus', 'haselnus'], ['schalenfruechte']],
  [['gluten', 'zoeliakie', 'weizen', 'dinkel', 'roggen', 'gerste', 'hafer'], ['gluten']],
  [['laktose', 'lactose', 'milch', 'molke', 'kasein', 'casein'], ['milch']],
  [['eier', 'huehnerei', 'eiweissallergie'], ['ei']],
  [['soja'], ['soja']],
  [['fisch'], ['fisch']],
  [['krebstier', 'krustentier', 'schalentier', 'garnele', 'krabbe', 'shrimp', 'meeresfruecht'], ['krebstiere', 'weichtiere']],
  [['muschel', 'tintenfisch', 'weichtier'], ['weichtiere']],
  [['sellerie'], ['sellerie']],
  [['senf'], ['senf']],
  [['sesam'], ['sesam']],
  [['lupine'], ['lupine']],
  [['sulfit', 'schwefel'], ['sulfite']],
  // Englisch und Spanisch (ohne Akzente). „soy“ heißt auf Spanisch auch „ich bin“: „soy alérgico“ meint kein Soja.
  [['peanut', 'groundnut', 'cacahuete', 'cacahuate', /\bmani\b/], ['erdnuss']],
  [[/(?<!coco|butter|dough)nuts?\b/, 'almond', 'pistachio', 'nuez', 'nueces', 'frutos secos', 'fruto seco', 'almendra', 'avellana', 'anacardo', 'pistacho', 'pacana', 'pecan'], ['schalenfruechte']],
  [['celiac', 'coeliac', 'wheat', 'spelt', 'barley', /\brye\b/, /\boats?\b/, 'trigo', 'espelta', 'centeno', 'cebada', /\bavena\b/], ['gluten']],
  [['dairy', 'milk', 'whey', 'lactosa', 'leche', 'lacteo', 'caseina'], ['milch']],
  [[/\beggs?\b/, 'huevo'], ['ei']],
  [[/\bsoya?\b(?!\s+(un|una|muy|alergic|intoleran|celiac|vegan|vegetarian))/, 'soybean', 'soyabean'], ['soja']],
  [[/(^|[^l])fish/, 'pescado', /\bpez\b/, /\bpeces\b/], ['fisch']],
  [['shellfish', 'seafood', 'crustacean', 'prawn', /\bcrabs?\b/, 'lobster', 'marisco', 'crustaceo', 'gamba', 'langostino', 'cangrejo', 'langosta'], ['krebstiere', 'weichtiere']],
  [['mussel', /\bclams?\b/, 'squid', 'octopus', 'oyster', 'scallop', 'mollusc', 'mollusk', 'mejillon', 'almeja', 'calamar', 'pulpo', /\bostras?\b/, 'molusco'], ['weichtiere']],
  [['celery', 'celeriac', /\bapio\b/], ['sellerie']],
  [['mustard', 'mostaza'], ['senf']],
  [['ajonjoli'], ['sesam']],
  [['lupin', 'altramu'], ['lupine']],
  [['sulphite', 'sulphur', 'sulfur', 'azufre'], ['sulfite']],
];

/** Allergene, die ein Freitext meint (z. B. „Nussallergie“ → Schalenfrüchte). */
export function allergensInText(text: string): Allergen[] {
  const t = fold(text);
  const out = new Set<Allergen>();
  for (const [words, allergens] of ALLERGEN_KEYWORDS) if (words.some((w) => (typeof w === 'string' ? t.includes(w) : w.test(t)))) allergens.forEach((a) => out.add(a));
  // „Ei“ als eigenes Wort (nicht in „Eisen“, „Eiweiß“ usw.)
  if (/(^|[^a-z])ei([^a-z]|$)/.test(t)) out.add('ei');
  return [...out];
}
/** Einfache Stammform für den Namensvergleich („Tomaten“ → „tomate“, „Pilze“ → „pilz“). */
const stem = (w: string) => w.replace(/(en|n|e|s)$/u, '');

/** Gleichbedeutende Wörter für Abneigungen (nur die häufigsten). */
const SYNONYMS: Record<string, string[]> = {
  pilz: ['champignon'],
  kohl: ['kohl', 'wirsing'],
  mushroom: ['champignon', 'pilz'],
  seta: ['champignon', 'pilz'],
  champinon: ['champignon', 'pilz'],
  cabbage: ['kohl', 'wirsing'],
  col: ['kohl', 'wirsing'],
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
  // Englisch und Spanisch
  fish: ['fisch'],
  seafood: ['fisch', 'meeresfruechte'],
  shellfish: ['meeresfruechte'],
  meat: ['gefluegel', 'rind', 'schwein', 'lamm'],
  'red meat': ['rind', 'schwein', 'lamm'],
  pork: ['schwein'],
  beef: ['rind'],
  lamb: ['lamm'],
  poultry: ['gefluegel'],
  pescado: ['fisch'],
  marisco: ['meeresfruechte'],
  carne: ['gefluegel', 'rind', 'schwein', 'lamm'],
  'carne roja': ['rind', 'schwein', 'lamm'],
  cerdo: ['schwein'],
  ternera: ['rind'],
  vacuno: ['rind'],
  cordero: ['lamm'],
};

/** Wörter aus einem Freitext (Komma, „und“/„and“/„y“, Zeilen), ohne „kein“, „no“ oder Artikel davor. */
export function textTerms(text: string): string[] {
  return text
    .split(/[,;/\n]|\bund\b|\s(?:oder|and|or|y|e|o|ni|nor)\s/iu)
    .map((t) => norm(t).replace(/[.!]+$/, '').replace(/^((keine?|keinen|no|not|without|any|the|sin|nada de|ni|el|la|los|las)\s+)+/, ''))
    .filter((t) => t.length >= 3);
}

/** Mögliche Einzahlformen eines englischen oder spanischen Wortes (berries → berry, tomatoes → tomato). */
const singulars = (w: string) => [w, w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/ies$/, 'y'), w.replace(/ces$/, 'z')];

function nameMatches(food: Food, term: string): boolean {
  const name = fold(food.name);
  const s = stem(term);
  if ((ORIGIN_TERMS[term] ?? ORIGIN_TERMS[s] ?? []).includes(food.herkunft)) return true;
  const fs = fold(s);
  if (fs.length >= 3 && name.includes(fs)) return true;
  // „Haselnuss“ → auch „Haselnüsse“: Stammform ohne doppeltes s vergleichen
  if (fs.endsWith('ss') && fs.length >= 5 && name.includes(fs.slice(0, -2))) return true;
  if ((SYNONYMS[fs] ?? SYNONYMS[s] ?? []).some((syn) => name.includes(fold(syn)))) return true;
  // Auf Englisch oder Spanisch eingegeben: mit den übersetzten Namen vergleichen (ganze Wörter, Einzahl oder Mehrzahl).
  const forms = singulars(fold(term));
  return (['en', 'es'] as const).some((l) =>
    fold(translate(l, food.name))
      .split(/[^a-z]+/)
      .some((word) => singulars(word).some((w) => w.length >= 3 && forms.some((f) => f.length >= 3 && (w === f || (l === 'en' && f.length >= 4 && w.endsWith(f)))))),
  ) || (term.includes(' ') && (['en', 'es'] as const).some((l) => fold(translate(l, food.name)).includes(fold(term))));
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
    else {
      allergensInText(raw).forEach((a) => blocked.add(a));
      freeTerms.push(...textTerms(raw));
    }
  }
  const dislikeTerms = textTerms(nutrition.dislikes);

  const foods: Food[] = [];
  const excluded: FoodFilterResult['excluded'] = [];
  for (const f of FOODS) {
    // Doppelte Sicherung: vegan nie mit tierischen Allergenen, vegetarisch nie mit Fisch/Meeresfrüchten.
    const animal = nutrition.diet === 'vegan' ? ANIMAL_ALLERGENS : nutrition.diet === 'vegetarisch' ? SEAFOOD_ALLERGENS : [];
    if ((origins && !origins.includes(f.herkunft)) || f.allergene.some((a) => animal.includes(a))) {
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
