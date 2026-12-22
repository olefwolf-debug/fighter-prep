// Prüft den KI-Ernährungsplan und rechnet die Nährwerte selbst nach (die KI liefert nur IDs und Gramm).
// Schritt 1: Mengen eines Tages an das Kalorienziel angleichen (nur in engen Grenzen).
// Schritt 2: Regeln prüfen. Jede Verletzung wird als verständlicher Satz zurückgegeben (für den Korrekturversuch).

import { NUTRITION_PLAN as R } from '@/config/safety-config';
import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { FOOD_BY_ID, nutrientsFor, type Food } from '@/data/foods';
import { findForbiddenTerms } from '@/lib/safety';
import type { FighterProfile, Weekday } from '@/types/profile';

import type { FightDay, NutritionWeek } from './day-targets';
import { WEEKDAYS, type NutritionMeal, type NutritionPlan } from './plan-schema';
import { t } from '@/i18n';

export interface Totals {
  kcal: number;
  protein: number;
  fett: number;
  kh: number;
  ballaststoffe: number;
}

const ZERO: Totals = { kcal: 0, protein: 0, fett: 0, kh: 0, ballaststoffe: 0 };

const add = (a: Totals, b: Totals): Totals => ({
  kcal: a.kcal + b.kcal,
  protein: a.protein + b.protein,
  fett: a.fett + b.fett,
  kh: a.kh + b.kh,
  ballaststoffe: a.ballaststoffe + b.ballaststoffe,
});

export function mealTotals(meal: NutritionMeal): Totals {
  return meal.zutaten.reduce((sum, it) => {
    const f = FOOD_BY_ID.get(it.food_id);
    return f ? add(sum, nutrientsFor(f, it.gramm)) : sum;
  }, ZERO);
}

export function dayTotals(meals: NutritionMeal[]): Totals {
  return meals.reduce((sum, m) => add(sum, mealTotals(m)), ZERO);
}

const DAY_NAMES: Record<Weekday, string> = { mo: 'Montag', di: 'Dienstag', mi: 'Mittwoch', do: 'Donnerstag', fr: 'Freitag', sa: 'Samstag', so: 'Sonntag' };
const isFatRich = (f: Food) => f.pro100g.fett >= 50;
/** Höchstmenge einer Zutat in Gramm. */
export const maxGramsFor = (f: Food): number => R.perFoodMaxGrams[f.id] ?? (isFatRich(f) ? R.fatRichMaxGrams : R.maxGramsPerItem);
/** Größere Mengen auf 5 g runden, kleine (z. B. Öl, Nüsse) auf 1 g – sonst verschiebt das Runden die Kalorien zu stark. */
const roundGrams = (g: number) => (g >= 50 ? Math.round(g / R.roundToGrams) * R.roundToGrams : Math.max(1, Math.round(g)));

/** Mengen eines Tages so angleichen, dass die Kalorien zum Ziel passen – nur innerhalb von R.scaleRange. */
export function scaleDay(meals: NutritionMeal[], targetKcal: number): { meals: NutritionMeal[]; factor: number } {
  const actual = dayTotals(meals).kcal;
  if (actual <= 0) return { meals, factor: 1 };
  const factor = targetKcal / actual;
  if (factor < R.scaleRange[0] || factor > R.scaleRange[1]) return { meals, factor };
  return {
    factor,
    meals: meals.map((m) => ({ ...m, zutaten: m.zutaten.map((it) => ({ ...it, gramm: roundGrams(it.gramm * factor) })) })),
  };
}

/** Der kleine Zucker-Snack vor dem Training – keine richtige Mahlzeit (kein Mindest-Eiweiß, zählt nicht mit). */
export const isQuickCarbs = (m: Pick<NutritionMeal, 'name'>) => m.name.trim() === R.quickCarbs.mealName;

function quickCarbErrors(meals: NutritionMeal[], wanted: boolean, name: string): string[] {
  const q = R.quickCarbs;
  const found = meals.filter(isQuickCarbs);
  if (found.length !== (wanted ? 1 : 0)) {
    return [wanted ? `${name}: genau einen Snack „${q.mealName}“ zusätzlich zu den Mahlzeiten planen (gefunden: ${found.length}).` : `${name}: an diesem Tag keinen Snack „${q.mealName}“ planen.`];
  }
  return found.flatMap((m) => {
    const t = mealTotals(m);
    const ok = t.kh >= q.checkG[0] && t.kh <= q.checkG[1] && t.fett <= q.maxFatG && t.ballaststoffe <= q.maxFiberG;
    return ok ? [] : [`${name}, ${m.name}: ${q.planG[0]}–${q.planG[1]} g Kohlenhydrate, höchstens ${q.maxFatG} g Fett und ${q.maxFiberG} g Ballaststoffe (geplant: ${Math.round(t.kh)} g, ${Math.round(t.fett)} g, ${Math.round(t.ballaststoffe)} g).`];
  });
}

function mealProteinErrors(meals: NutritionMeal[], weightKg: number, name: string): string[] {
  const min = R.minProteinPerMealPerKg * weightKg;
  return meals
    .filter((m) => !isQuickCarbs(m) && mealTotals(m).protein < min)
    .map((m) => `${name}, ${m.name}: nur ${Math.round(mealTotals(m).protein)} g Eiweiß, mindestens ${Math.round(min)} g pro Mahlzeit.`);
}

/** Natrium aus den Lebensmitteln eines Tages (mg), ohne zugegebenes Salz. */
export function daySodium(meals: NutritionMeal[]): number {
  return meals.reduce((s, m) => s + m.zutaten.reduce((x, it) => x + ((FOOD_BY_ID.get(it.food_id)?.pro100g.natrium_mg ?? 0) * it.gramm) / 100, 0), 0);
}

/** So viel Salz darf an einem ballaststoffarmen Tag noch dazu (g, auf 0,5 g abgerundet). */
export const saltToAdd = (meals: NutritionMeal[], sodiumMg: number): number =>
  Math.max(0, Math.floor(((sodiumMg - daySodium(meals)) / WL.fightWeekFood.sodiumMgPerGSalt) * 2) / 2);

/** Regeln der ballaststoffarmen Tage vor dem Wiegen (feste Grenzen). */
function fightDayErrors(meals: NutritionMeal[], fight: FightDay, name: string): string[] {
  if (!fight.cut) return [];
  const sum = dayTotals(meals);
  const { fiberMaxG, sodiumMg, carbsMaxG } = fight.cut;
  const out: string[] = [];
  if (sum.ballaststoffe > fiberMaxG) out.push(`${name}: ${Math.round(sum.ballaststoffe * 10) / 10} g Ballaststoffe, erlaubt sind höchstens ${fiberMaxG} g. Ballaststoffärmere Lebensmittel nehmen.`);
  if (daySodium(meals) > sodiumMg) out.push(`${name}: ${Math.round(daySodium(meals))} mg Natrium, erlaubt sind höchstens ${sodiumMg} mg. Salzärmere Lebensmittel nehmen.`);
  if (carbsMaxG !== null && sum.kh > carbsMaxG) out.push(`${name}: ${Math.round(sum.kh)} g Kohlenhydrate, erlaubt sind höchstens ${carbsMaxG} g.`);
  for (const id of WL.fightWeekFood.unknownFiberFoods) {
    if (meals.some((m) => m.zutaten.some((it) => it.food_id === id))) out.push(`${name}: „${id}“ ist an ballaststoffarmen Tagen nicht erlaubt.`);
  }
  return out;
}

function macroErrors(meals: NutritionMeal[], tg: NutritionWeek['days'][number]['targets'], name: string, fight?: FightDay): string[] {
  const sum = dayTotals(meals);
  const out: string[] = [];
  const check = (label: string, actual: number, target: number, [lo, hi]: readonly [number, number]) => {
    if (target <= 0) return;
    const dev = actual / target - 1;
    if (dev < lo || dev > hi) out.push(`${name}: ${label} ${Math.round(actual)} g statt ${target} g (erlaubt ${pct(lo)} bis +${pct(hi)}). Zusammensetzung ändern.`);
  };
  // Weniger Kohlenhydrate: Eiweiß und Fett dürfen sich gegenseitig ersetzen (die Kalorien stimmen trotzdem).
  const low = fight?.cut != null && fight.carbs !== 'normal';
  check('Eiweiß', sum.protein, tg.proteinG, low ? [R.proteinTolerance[0], 0.3] : R.proteinTolerance);
  // Bei der strengen Stufe gilt nur die Obergrenze (fightDayErrors).
  if (fight?.carbs !== 'streng') check('Kohlenhydrate', sum.kh, tg.carbsG, R.carbsTolerance);
  check('Fett', sum.fett, tg.fatG, low ? [-0.35, R.fatTolerance[1]] : R.fatTolerance);
  return out;
}

/** Höchstmengen nach dem Angleichen (aus 60 g Öl dürfen nicht 69 g werden). */
function gramErrors(meals: NutritionMeal[], name: string): string[] {
  const out: string[] = [];
  for (const m of meals)
    for (const it of m.zutaten) {
      const f = FOOD_BY_ID.get(it.food_id);
      if (f && it.gramm > maxGramsFor(f)) out.push(`${name}, ${m.name}: ${f.id} wären nach dem Angleichen ${it.gramm} g – höchstens ${maxGramsFor(f)} g. Menge verringern.`);
    }
  return out;
}

/**
 * Regeln, die nach jedem Angleichen der Mengen gelten (auch in Folgewochen ohne KI):
 * Eiweiß pro Mahlzeit, Makros im Rahmen, Höchstmengen. Leer = in Ordnung.
 */
export function scaledDayErrors(meals: NutritionMeal[], tg: NutritionWeek['days'][number]['targets'], weightKg: number, name: string, fight?: FightDay): string[] {
  return [...mealProteinErrors(meals, weightKg, name), ...macroErrors(meals, tg, name, fight), ...gramErrors(meals, name), ...(fight ? fightDayErrors(meals, fight, name) : [])];
}

export interface CheckResult {
  /** Plan mit angeglichenen Mengen. */
  plan: NutritionPlan;
  errors: string[];
  totals: Partial<Record<Weekday, Totals>>;
}

const pct = (n: number) => `${Math.round(n * 100)} %`;

/**
 * @param week Ziele je Wochentag (aus nutritionWeek)
 * @param allowedIds Lebensmittel, die für diese Person erlaubt sind (aus foodsForProfile)
 */
export function checkNutritionPlan(plan: NutritionPlan, week: NutritionWeek, allowedIds: ReadonlySet<string>, weightKg: number): CheckResult {
  const errors: string[] = [];
  const totals: CheckResult['totals'] = {};

  // Tage vollständig und jeder genau einmal
  const seen = plan.tage.map((t) => t.tag);
  const wanted = new Set(week.days.map((d) => d.day));
  for (const d of WEEKDAYS) {
    const n = seen.filter((x) => x === d).length;
    if (!wanted.has(d)) {
      if (n > 0) errors.push(`${DAY_NAMES[d]} gehört nicht zu diesem Plan. Nur die Tage aus <tagesziele>.`);
    } else if (n !== 1) errors.push(`${DAY_NAMES[d]} muss genau einmal vorkommen (gefunden: ${n}).`);
  }

  // Zutaten prüfen (vor dem Angleichen, damit unbekannte IDs die Rechnung nicht verfälschen)
  const used = new Set<string>();
  for (const t of plan.tage) {
    for (const m of t.mahlzeiten) {
      if (m.zutaten.length === 0 || m.zutaten.length > R.maxItemsPerMeal) {
        errors.push(`${DAY_NAMES[t.tag]}, ${m.name}: 1 bis ${R.maxItemsPerMeal} Zutaten pro Mahlzeit.`);
      }
      for (const it of m.zutaten) {
        const f = FOOD_BY_ID.get(it.food_id);
        if (!f) {
          errors.push(`${DAY_NAMES[t.tag]}, ${m.name}: unbekanntes Lebensmittel „${it.food_id}“. Nur IDs aus <lebensmittel>.`);
          continue;
        }
        if (!allowedIds.has(f.id)) {
          errors.push(`${DAY_NAMES[t.tag]}, ${m.name}: „${f.id}“ ist für diese Person nicht erlaubt (Ernährungsform, Unverträglichkeit oder Abneigung).`);
        }
        const max = maxGramsFor(f);
        if (!(it.gramm >= 1 && it.gramm <= max)) {
          errors.push(`${DAY_NAMES[t.tag]}, ${m.name}: ${f.id} mit ${it.gramm} g – erlaubt sind 1 bis ${max} g.`);
        }
        used.add(f.id);
      }
    }
  }
  // Kampfwoche: einfacheres Essen; bei nur wenigen restlichen Tagen entsprechend weniger.
  const minFoods = week.fightWeek ? Math.min(WL.fightWeekFood.minDifferentFoods, 2 * week.days.length) : R.minDifferentFoodsPerWeek;
  if (used.size < minFoods) {
    errors.push(`Zu wenig Abwechslung: ${used.size} verschiedene Lebensmittel in der Woche, mindestens ${minFoods}.`);
  }

  // Angleichen und Ziele prüfen
  const scaledDays = plan.tage.map((t) => {
    const target = week.days.find((d) => d.day === t.tag);
    if (!target) return t;
    const tg = target.targets;
    const { meals, factor } = scaleDay(t.mahlzeiten, tg.kcal);
    const name = DAY_NAMES[t.tag];

    const mealCount = t.mahlzeiten.filter((m) => !isQuickCarbs(m)).length;
    errors.push(...quickCarbErrors(meals, target.quickCarbs !== undefined, name));
    if (mealCount !== week.mealsPerDay) {
      errors.push(`${name}: genau ${week.mealsPerDay} Mahlzeiten planen (gefunden: ${mealCount}).`);
    }
    const scaled = factor >= R.scaleRange[0] && factor <= R.scaleRange[1];

    // Eiweiß pro Mahlzeit und Gemüse – unabhängig davon, ob sich der Tag angleichen lässt.
    errors.push(...mealProteinErrors(meals, weightKg, name));
    const hasVeg = meals.some((m) => m.zutaten.some((it) => FOOD_BY_ID.get(it.food_id)?.gruppe === 'gemuese'));
    if (!hasVeg && !target.fight?.cut) errors.push(`${name}: an jedem Tag Gemüse einplanen.`);

    if (!scaled) {
      const actual = Math.round(dayTotals(t.mahlzeiten).kcal);
      errors.push(`${name}: ${actual} kcal statt ${tg.kcal} kcal – Mengen anpassen (höchstens ±${Math.round((R.scaleRange[1] - 1) * 100)} % Abweichung).`);
      return t;
    }
    totals[t.tag] = dayTotals(meals);
    errors.push(...macroErrors(meals, tg, name, target.fight), ...gramErrors(meals, name), ...(target.fight ? fightDayErrors(meals, target.fight, name) : []));
    return { ...t, mahlzeiten: meals };
  });

  const forbidden = findForbiddenTerms(JSON.stringify(plan));
  if (forbidden.length) errors.push(`Verbotene Inhalte gefunden (${forbidden.join(', ')}). Solche Methoden dürfen nie vorkommen.`);

  return { plan: { ...plan, tage: scaledDays }, errors: [...new Set(errors)], totals };
}

// ---------- Calcium und Eisen (Wochenschnitt) ----------

export interface MicroTargets {
  calciumMg: number;
  ironMg: number;
}

/** Tagesziele für Calcium und Eisen nach Alter und Geschlecht (EFSA). */
export function microTargets(profile: Pick<FighterProfile, 'age' | 'sex'>): MicroTargets {
  const c = R.calciumMg;
  const i = R.ironMg;
  const calciumMg = profile.age < 18 ? c.under18 : profile.age < 25 ? c.under25 : c.adult;
  const ironMg =
    profile.sex === 'male'
      ? profile.age < 18
        ? i.maleUnder18
        : i.male
      : profile.age < 18
        ? i.femaleUnder18
        : profile.age < 50
          ? i.femaleUnder50
          : i.female50plus;
  return { calciumMg, ironMg };
}

/** Durchschnitt pro Tag über die Woche (mg). Fehlende Werte in der Lebensmittel-Liste zählen als 0. */
export function microAverage(plan: NutritionPlan): MicroTargets {
  let calcium = 0;
  let iron = 0;
  for (const t of plan.tage)
    for (const m of t.mahlzeiten)
      for (const it of m.zutaten) {
        const f = FOOD_BY_ID.get(it.food_id);
        if (!f) continue;
        calcium += ((f.pro100g.calcium_mg ?? 0) * it.gramm) / 100;
        iron += ((f.pro100g.eisen_mg ?? 0) * it.gramm) / 100;
      }
  const days = Math.max(1, plan.tage.length);
  return { calciumMg: calcium / days, ironMg: iron / days };
}

/** Sätze, wenn Calcium oder Eisen im Wochenschnitt zu niedrig sind (leer = in Ordnung). */
export function microShortfalls(plan: NutritionPlan, profile: Pick<FighterProfile, 'age' | 'sex'>): string[] {
  const target = microTargets(profile);
  const avg = microAverage(plan);
  const out: string[] = [];
  if (avg.calciumMg < target.calciumMg * R.microMinShare) {
    out.push(t('Calcium im Wochenschnitt nur {0} mg pro Tag, Ziel {1} mg.', Math.round(avg.calciumMg), target.calciumMg));
  }
  if (avg.ironMg < target.ironMg * R.microMinShare) {
    out.push(t('Eisen im Wochenschnitt nur {0} mg pro Tag, Ziel {1} mg.', Math.round(avg.ironMg * 10) / 10, target.ironMg));
  }
  return out;
}
