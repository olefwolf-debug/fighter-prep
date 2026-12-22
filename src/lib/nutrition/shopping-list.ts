// Einkaufszettel (Schritt 5.4): Der Code zählt die Mengen des Wochenplans zusammen, sortiert nach Abteilung,
// prüft noch einmal Ernährungsform, Unverträglichkeiten und Abneigungen und gibt Hinweise für verpackte Lebensmittel.
// Keine KI beteiligt.

import { FOOD_BY_ID, foodsForProfile, type Allergen, type Food } from '@/data/foods';
import type { FighterProfile } from '@/types/profile';

import type { NutritionPlan } from './plan-schema';
import { lang, msg, num, t } from '@/i18n';

type Aisle = Food['abteilung'];

/** Reihenfolge wie bei einem typischen Weg durch den Supermarkt. */
export const AISLES: { key: Aisle; label: string }[] = [
  { key: 'obst_gemuese', label: msg('Obst und Gemüse') },
  { key: 'brot', label: msg('Brot und Backwaren') },
  { key: 'fleisch_fisch', label: msg('Fleisch und Fisch') },
  { key: 'kuehlregal', label: msg('Kühlregal') },
  { key: 'trocken', label: msg('Nudeln, Reis, Getreide, Nüsse') },
  { key: 'konserven', label: msg('Konserven') },
  { key: 'gewuerze_oele', label: msg('Öle, Soßen, Gewürze') },
  { key: 'tiefkuehl', label: msg('Tiefkühl') },
];

/** Stückzahl statt Gramm (essbarer Anteil pro Stück, USDA: großes Ei ohne Schale ca. 50 g). */
const PIECES: Record<string, { grams: number; label: string }> = {
  ei: { grams: 50, label: msg('Stück') },
};
/** Getränke in ml (Dichte ≈ 1, für den Einkauf genau genug). */
const LIQUIDS = new Set(['milch_1_5', 'milch_3_5', 'sojadrink', 'orangensaft']);
const HALAL_MEAT = new Set<Food['herkunft']>(['gefluegel', 'rind', 'lamm']);
const CHEESE_WITH_RENNET = new Set(['cheddar', 'gouda', 'emmentaler', 'parmesan', 'feta', 'mozzarella_light', 'huettenkaese', 'frischkaese', 'ricotta']);
/** Kann Gelatine enthalten – bei Halal und vegetarisch auf die Zutatenliste achten. */
const MAY_CONTAIN_GELATINE = new Set(['griech_joghurt_mager', 'griech_joghurt', 'joghurt_natur', 'frischkaese']);

export interface ShoppingItem {
  id: string;
  name: string;
  /** Summe der Woche in Gramm (essbarer Anteil, so gewogen wie im Plan). */
  grams: number;
  /** Anzeige, z. B. „1,2 kg“, „6 Stück“, „750 ml“. */
  amount: string;
  /** Hinweise zum Einkauf, z. B. „Zutatenliste prüfen“. */
  hints: string[];
  /** Passt nicht (mehr) zu den Angaben – z. B. nach einer neuen Unverträglichkeit. Grund in Worten. */
  conflict: string | null;
}

export interface ShoppingList {
  aisles: { key: Aisle; label: string; items: ShoppingItem[] }[];
  /** Lebensmittel, die nicht (mehr) zu den Angaben passen. Nicht kaufen, Plan anpassen. */
  conflicts: ShoppingItem[];
  /** Allgemeine Hinweise für den ganzen Zettel. */
  notes: string[];
}

const fmtNumber = (n: number) => num(n, { maximumFractionDigits: 2 });

/** Aufgerundet, damit es sicher reicht: unter 1 kg auf 10 g, darüber auf 50 g. */
export function formatAmount(food: Food, grams: number): string {
  const piece = PIECES[food.id];
  if (piece) return `${Math.ceil(grams / piece.grams)} ${t(piece.label)}`;
  const unit = LIQUIDS.has(food.id) ? ['ml', 'l'] : ['g', 'kg'];
  const rounded = grams < 1000 ? Math.ceil(grams / 10) * 10 : Math.ceil(grams / 50) * 50;
  return rounded < 1000 ? `${rounded} ${unit[0]}` : `${fmtNumber(rounded / 1000)} ${unit[1]}`;
}

function hintsFor(food: Food, profile: FighterProfile): string[] {
  const n = profile.nutrition;
  const hints: string[] = [];
  const packaged = (food.zustand === 'fertig' || food.zustand === 'abgetropft') && food.abteilung !== 'obst_gemuese' && food.gruppe !== 'fett';
  const careful = n.intolerances.length > 0 || n.diet === 'vegan' || n.diet === 'vegetarisch' || n.diet === 'pescetarisch' || n.diet === 'halal';
  if (packaged && careful) hints.push(t('Zutatenliste prüfen (Zusätze und Spuren)'));
  if (n.diet === 'halal' && HALAL_MEAT.has(food.herkunft)) hints.push(t('Auf Halal-Kennzeichnung achten'));
  if (CHEESE_WITH_RENNET.has(food.id)) {
    if (n.diet === 'halal') hints.push(t('Auf Halal-Kennzeichnung achten (Lab)'));
    if (n.diet === 'vegetarisch' || n.diet === 'pescetarisch') hints.push(t('Auf vegetarisches Lab achten'));
  }
  if (MAY_CONTAIN_GELATINE.has(food.id) && (n.diet === 'halal' || n.diet === 'vegetarisch' || n.diet === 'pescetarisch')) {
    hints.push(t('Ohne Gelatine kaufen'));
  }
  return hints;
}

const ALLERGEN_NAME: Record<Allergen, string> = {
  gluten: msg('Gluten'),
  krebstiere: msg('Krebstiere'),
  ei: msg('Ei'),
  fisch: msg('Fisch'),
  erdnuss: msg('Erdnüsse'),
  soja: msg('Soja'),
  milch: msg('Milch'),
  schalenfruechte: msg('Nüsse'),
  sellerie: msg('Sellerie'),
  senf: msg('Senf'),
  sesam: msg('Sesam'),
  sulfite: msg('Sulfite'),
  lupine: msg('Lupine'),
  weichtiere: msg('Weichtiere'),
};
const REASONS: string[] = [msg('Ernährungsform'), msg('Unverträglichkeit'), msg('Abneigung')];

/** Grund aus der Lebensmittel-Auswahl, lesbar und in der Sprache der App. */
function conflictText(reason: string | undefined): string | null {
  if (!reason) return null;
  const [kind, allergen] = reason.replace(')', '').split(' (');
  const name = REASONS.includes(kind) ? t(kind) : kind;
  return allergen ? `${name}: ${t(ALLERGEN_NAME[allergen as Allergen] ?? allergen)}` : name;
}

export const CONFLICT_NOTE = msg('Einige Lebensmittel passen nicht mehr zu deinen Angaben. Nicht kaufen und den Ernährungsplan anpassen.');

/** Einkaufszettel für eine Woche des Plans. */
export function buildShoppingList(plan: NutritionPlan, profile: FighterProfile): ShoppingList {
  const totals = new Map<string, number>();
  for (const t of plan.tage) {
    for (const m of t.mahlzeiten) {
      for (const it of m.zutaten) totals.set(it.food_id, (totals.get(it.food_id) ?? 0) + it.gramm);
    }
  }
  // Noch einmal gegen die aktuellen Angaben prüfen (die können sich seit dem Plan geändert haben).
  const excluded = new Map(foodsForProfile(profile.nutrition).excluded.map((e) => [e.id, e.reason]));

  const items: (ShoppingItem & { aisle: Aisle })[] = [];
  for (const [id, grams] of totals) {
    const food = FOOD_BY_ID.get(id);
    if (!food || grams <= 0) continue;
    items.push({
      id,
      name: food.name,
      grams,
      amount: formatAmount(food, grams),
      hints: hintsFor(food, profile),
      conflict: conflictText(excluded.get(id)),
      aisle: food.abteilung,
    });
  }
  items.sort((a, b) => t(a.name).localeCompare(t(b.name), lang()));

  const ok = items.filter((i) => !i.conflict);
  const conflicts = items.filter((i) => i.conflict).map(({ aisle: _a, ...rest }) => rest);
  const notes = [t('Mengen ohne Schale und Abfall: Bei Obst und Gemüse etwas mehr kaufen.'), t('Reis, Nudeln, Haferflocken und Hülsenfrüchte sind trocken (ungekocht) gerechnet.')];
  if (conflicts.length) notes.unshift(t(CONFLICT_NOTE));

  return {
    aisles: AISLES.map((a) => ({ ...a, items: ok.filter((i) => i.aisle === a.key).map(({ aisle: _a, ...rest }) => rest) })).filter((a) => a.items.length > 0),
    conflicts,
    notes,
  };
}

/** Abhaken: welcher Zettel (listKey, z. B. Erstellungszeit des Plans) und welche Lebensmittel schon im Korb sind. */
export interface ShoppingChecks {
  listKey: string;
  checked: string[];
}

/** Gespeicherte Haken gelten nur für denselben Zettel; bei einem neuen Plan beginnt man leer. */
export function checksFor(stored: unknown, listKey: string): string[] {
  if (!stored || typeof stored !== 'object') return [];
  const s = stored as Partial<ShoppingChecks>;
  if (s.listKey !== listKey || !Array.isArray(s.checked)) return [];
  return s.checked.filter((x): x is string => typeof x === 'string');
}

export function toggleCheck(checked: string[], id: string): string[] {
  return checked.includes(id) ? checked.filter((x) => x !== id) : [...checked, id];
}
