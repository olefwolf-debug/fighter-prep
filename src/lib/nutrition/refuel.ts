// Auffüllen nach dem Wiegen (Schritt 6.4): Der Code rechnet Trinken, Kohlenhydrate und einen Beispiel-Essensplan
// vom Wiegen bis zum Kampf. Keine KI. Werte: WL.refuel. Alle Zeiten zählen ab dem Wiegen; die Uhrzeit ist freiwillig
// (Entscheidung Ole, 22.12.2026) und verbessert dann die Nacht und die Anzeige. Passt eine Menge nicht in die Zeit, wird sie gekürzt und das ehrlich gesagt.

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { foodsForProfile, type Food } from '@/data/foods';
import type { CarbStep, CutStages } from '@/lib/calc/cut-stages';
import { weighInDaysBefore } from '@/lib/calc/fight-dates';
import { smallCutOnly } from '@/lib/training/rules';
import type { FighterProfile } from '@/types/profile';

import type { FightWeekState } from './fight-week';

const R = WL.refuel;
const F = WL.fightWeekFood;

export interface RefuelMeal {
  /** Stunden nach dem Wiegen. */
  hour: number;
  kind: 'snack' | 'mahlzeit';
  /** Erste Mahlzeit nach dem Schlafen. */
  afterSleep: boolean;
  /** Gesetzt, wenn die Mahlzeit in die letzten Stunden vor dem Kampf fällt. */
  hoursBeforeFight: number | null;
  carbsG: number;
  items: { food: Food; grams: number }[];
}

export interface RefuelPlan {
  hours: number;
  /** Bis zu diesem Gewicht (Beginn der Kampfwoche) auffüllen, nie darüber. */
  ceilingKg: number;
  weighInKg: number;
  /** Verlorenes Wasser laut Plan. */
  lostWaterMl: number;
  /** Einzelne Portionen Elektrolytlösung (leer = kaum Wasser verloren). */
  drinks: { hour: number; ml: number }[];
  electrolyteMl: number;
  /** Danach normal trinken, bis zum Kampf bzw. in den ersten 24 Stunden. */
  normalMl: number;
  carbStep: CarbStep;
  carbsG: number;
  carbsWantedG: [number, number];
  meals: RefuelMeal[];
  /** Angenommene Schlafzeit in Stunden nach dem Wiegen (null = keine Nacht dazwischen). */
  sleep: { from: number; to: number } | null;
  /** Uhrzeit des Wiegens in Stunden (z. B. 18,5), null = nicht angegeben. */
  weighInClock: number | null;
  waterFits: boolean;
  carbsFit: boolean;
  /** Rechnerische Zunahme in kg, nie mehr als ceilingKg − weighInKg. */
  gainKg: number;
}

/** Warum es keinen Auffüll-Plan gibt. */
export type RefuelShortReason = 'kein-cut' | 'jugend' | 'gesperrt' | 'unbekannt';

export type Refuel =
  | { kind: 'vorbei' }
  | { kind: 'kurz'; reason: RefuelShortReason; hours: number }
  | {
      kind: 'plan';
      plan: RefuelPlan;
      /** Die eingegebene Uhrzeit passt nicht zum Wiegetag und wird nicht benutzt. */
      timeMismatch: boolean;
      /** Eingegebenes Wiegegewicht: benutzt, nicht angegeben oder unglaubwürdig (dann zählt das Zielgewicht). */
      weight: 'fehlt' | 'ok' | 'zu-hoch' | 'zu-niedrig';
      /** Laut Wiegegewicht ist mehr Wasser weg, als die App je planen würde. */
      tooDry: boolean;
    };

/** Freiwillige Angaben am Wiegetag. */
export interface WeighInInput {
  time: string | null;
  kg: number | null;
}

/** Bausteine nach dem echten Gewicht: erst Darm und Kohlenhydrate wie geplant, der Rest gilt als Wasser (vorsichtig). */
export function stagesFromWeight(startKg: number, weighInKg: number, planned: CutStages): CutStages {
  let rest = Math.max(0, ((startKg - weighInKg) / startKg) * 100);
  const take = (max: number) => {
    const n = Math.min(rest, max);
    rest -= n;
    return n;
  };
  const gutPercent = take(planned.gutPercent);
  const carbsPercent = take(planned.carbsPercent);
  return { ...planned, gutPercent, carbsPercent, waterPercent: rest };
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const down = (n: number, step: number) => Math.floor(n / step + 1e-9) * step;

/** "18:30" → 18,5; null bei leerer oder ungültiger Angabe. */
export function clockHours(time: string | null | undefined): number | null {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time ?? '');
  return m ? Number(m[1]) + Number(m[2]) / 60 : null;
}

/** Passt die Uhrzeit zu Stunden und Tag des Wiegens? 12 Std. mit Wiegen am Vorabend geht z. B. nicht um 8 Uhr. */
export const clockFits = (clock: number, hours: number, daysBefore: number) => Math.floor((clock + hours) / 24 + 1e-9) === daysBefore;

/** Nacht, wenn die Uhrzeit des Wiegens bekannt ist. */
function sleepByClock(hours: number, clock: number): RefuelPlan['sleep'] {
  // Spät abends oder nachts gewogen: nach der ersten Stunde schlafen.
  const bed = clock >= R.bedtimeHour - 1 || clock < 5 ? 1 : R.bedtimeHour - clock;
  const to = Math.min(bed + R.sleepHours, hours - R.wakeHoursBeforeFight);
  if (hours < R.sleepMinHours || to <= bed) return null;
  // Lieber früher ins Bett als kürzer schlafen, aber erst nach den ersten Portionen.
  return { from: Math.min(bed, Math.max(R.sleepMinEvening, to - R.sleepHours)), to };
}

/** Nacht zwischen Wiegen und Kampf. Ohne Uhrzeit: Wann genau gewogen wird, weiß die App nicht: vorsichtig wenig wache Zeit am Abend. */
export function sleepWindow(hours: number, daysBefore: number, clock: number | null = null): RefuelPlan['sleep'] {
  if (clock !== null) return sleepByClock(hours, clock);
  if (daysBefore < 1 || hours < R.sleepMinHours) return null;
  const sleep = Math.min(R.sleepHours, hours - R.minAwakeHours);
  const from = Math.min(R.eveningHours, (hours - sleep) / 2);
  return { from, to: from + sleep };
}

/** Rechnerische Zunahme: Trinken über dem normalen Verbrauch + gefüllter Darm + trockener Teil der Kohlenhydratspeicher. */
function dryGainKg(startKg: number, stages: Pick<CutStages, 'gutPercent' | 'carbsPercent'>, carbsG: number) {
  return (startKg * stages.gutPercent) / 100 + Math.min(carbsG / 1000, ((startKg * stages.carbsPercent) / 100) * R.glycogenDryShare);
}

export interface RefuelInput {
  startKg: number;
  weighInKg: number;
  hours: number;
  daysBefore: number;
  stages: CutStages;
  clock?: number | null;
}

/** Alle Mengen, noch ohne Lebensmittel. */
export function refuelAmounts({ startKg, weighInKg, hours, daysBefore, stages, clock = null }: RefuelInput): RefuelPlan {
  const kg = weighInKg;
  const end = Math.min(R.planHours, hours);
  /** Ab hier nur noch kleine Schlucke. */
  const stop = Math.min(R.planHours, Math.max(0, hours - R.stopHoursBefore));
  const sleep = sleepWindow(hours, daysBefore, clock);
  const asleep = (h: number) => sleep !== null && h >= sleep.from && h < sleep.to;
  const awakeBetween = (a: number, b: number) =>
    Math.max(0, b - a) - (sleep ? Math.max(0, Math.min(b, sleep.to) - Math.max(a, sleep.from)) : 0);

  // ---------- Essen: Zeitpunkte, höchstens carbsPerHourG pro Stunde bis zum nächsten Zeitpunkt ----------
  const times: number[] = [];
  for (const h of R.snackHours) if (h < stop && !asleep(h)) times.push(h);
  for (let h: number = R.firstMealHour; h < stop; h += R.mealEveryHours) {
    if (asleep(h)) h = sleep!.to;
    if (h < stop) times.push(h);
  }
  const slots = times.map((hour, i) => {
    const gap = awakeBetween(hour, times[i + 1] ?? stop);
    const early = hour < R.firstMealHour;
    const late = hours - hour < R.lastMealHoursBefore;
    const rate = early ? R.carbsPerHourWithDrinkG : R.carbsPerHourG;
    const max = Math.min(rate * gap, early || late ? R.carbsPerHourG : R.mealMaxCarbsG);
    const kind: RefuelMeal['kind'] = early || late ? 'snack' : 'mahlzeit';
    return { hour, kind, max, afterSleep: sleep !== null && hour === sleep.to, hoursBeforeFight: late ? hours - hour : null };
  });
  const room = slots.reduce((s, x) => s + x.max, 0);
  const [lo, hi] = R.carbsPerKg[stages.carbs];
  const wantedG = ((lo + hi) / 2) * kg;
  const share = room > 0 ? Math.min(1, wantedG / room) : 0;
  const meals = slots.map(({ max, ...slot }): RefuelMeal => ({ ...slot, carbsG: down(max * share, 5), items: [] })).filter((m) => m.carbsG > 0);
  const carbsG = meals.reduce((s, m) => s + m.carbsG, 0);

  // ---------- Trinken: nie über dem Gewicht vom Beginn der Kampfwoche ----------
  const lostWaterMl = startKg * stages.waterPercent * 10;
  const turnoverMl = (F.drinkNormalMlPerKg[0] * kg * end) / 24;
  const dryKg = dryGainKg(startKg, stages, carbsG);
  const capMl = clamp(turnoverMl + (startKg - weighInKg - dryKg) * 1000, 0, F.maxDrinkMl);

  // Sehr kleine Verluste (unter einer Portion) deckt das normale Trinken mit ab.
  const tiny = lostWaterMl * R.replaceShare[1] < R.portionMl[0];
  const wantedMl = tiny ? 0 : down(Math.min(lostWaterMl * R.replaceShare[1], capMl), 50);
  const first = hours >= R.bigFirstDrinkMinHours ? down(clamp(R.firstDrinkMlPerKg * kg, R.firstDrinkMl[0], R.firstDrinkMl[1]), 50) : R.portionMl[0];
  const drinks: RefuelPlan['drinks'] = [];
  const step = R.portionEveryMin / 60;
  let left = wantedMl;
  for (let h = 0; h <= stop && left > 0; h += step) {
    if (asleep(h)) continue;
    const lastHour = drinks.filter((d) => d.hour > h - 1).reduce((s, d) => s + d.ml, 0);
    const ml = Math.min(left, h === 0 ? first : R.portionTargetMl, R.maxDrinkMlPerHour - lastHour);
    drinks.push({ hour: h, ml });
    left -= ml;
  }
  const electrolyteMl = wantedMl - left;
  const doneAt = drinks.length ? drinks[drinks.length - 1].hour + step : 0;
  const perHour = (F.drinkNormalMlPerKg[0] * kg) / R.awakeHoursPerDay;
  const normalMl = down(Math.max(0, Math.min(perHour * awakeBetween(doneAt, stop), capMl - electrolyteMl)), 100);

  return {
    hours,
    ceilingKg: startKg,
    weighInKg,
    lostWaterMl,
    drinks,
    electrolyteMl,
    normalMl,
    carbStep: stages.carbs,
    carbsG,
    carbsWantedG: [Math.round(lo * kg), Math.round(hi * kg)],
    meals,
    sleep,
    weighInClock: clock,
    waterFits: tiny || electrolyteMl >= lostWaterMl * R.replaceShare[0] - 50,
    // Ohne gesenkte Kohlenhydrate sind die Speicher nicht leer: Dann fehlt auch bei wenig Zeit nichts.
    carbsFit: stages.carbs === 'normal' || carbsG >= lo * kg - 5 * Math.max(1, meals.length),
    gainKg: Math.max(0, electrolyteMl + normalMl - turnoverMl) / 1000 + dryKg,
  };
}

// ---------- Lebensmittel ----------

const SNACKS = ['banane', 'toastbrot', 'reiswaffeln', 'bagel'];
const STARCH = ['reis', 'kartoffeln', 'nudeln', 'reisnudeln'];
const SWEET = ['honig', 'marmelade', 'ahornsirup'];
const LEAN = ['haehnchenbrust', 'putenbrust', 'kabeljau', 'seelachs', 'eiklar', 'griech_joghurt_mager', 'tofu'];
/** Anteil der Kohlenhydrate einer Mahlzeit aus Süßem – hält die Portion klein. */
const SWEET_SHARE = 0.25;

export function withFoods(plan: RefuelPlan, profile: FighterProfile): RefuelPlan {
  const custom = profile.nutrition.diet === 'andere';
  // Eigene Ernährungsform: Der Code kennt die Regeln nicht, darum nur Pflanzliches.
  const allowed = foodsForProfile(profile.nutrition).foods.filter((f) => !custom || (f.herkunft === 'pflanzlich' && f.id !== 'tofu'));
  const light = (f: Food) => f.pro100g.ballaststoffe <= R.foodMaxFiberG && f.pro100g.fett <= R.foodMaxFatG;
  const from = (ids: string[]) => ids.map((id) => allowed.find((f) => f.id === id)).filter((f): f is Food => f !== undefined && light(f));
  const anyCarb = allowed.filter((f) => f.gruppe === 'kohlenhydrate' && light(f) && f.pro100g.ballaststoffe <= 3.5);
  const starch = [from(STARCH), anyCarb].find((l) => l.length) ?? [];
  const snacks = [from(SNACKS), starch].find((l) => l.length) ?? [];
  const sweet = from(SWEET)[0];
  const lean = from(LEAN);
  const at = (list: Food[], i: number) => (list.length ? list[i % list.length] : undefined);

  let snackNo = 0;
  let mealNo = 0;
  const meals = plan.meals.map((m): RefuelMeal => {
    const items: RefuelMeal['items'] = [];
    let open = m.carbsG;
    const add = (food: Food | undefined, carbs: number) => {
      if (!food || carbs <= 0) return;
      const grams = down((carbs / food.pro100g.kh) * 100, 5);
      if (grams <= 0) return;
      items.push({ food, grams });
      open -= (grams * food.pro100g.kh) / 100;
    };
    if (m.kind === 'snack') {
      add(at(snacks, snackNo++), sweet && m.carbsG > 30 ? m.carbsG * (1 - SWEET_SHARE) : m.carbsG);
      if (sweet && m.carbsG > 30) add(sweet, open);
    } else {
      const p = at(lean, mealNo);
      if (p) {
        const grams = down((R.mealProteinG / p.pro100g.protein) * 100, 10);
        items.push({ food: p, grams });
        open -= (grams * p.pro100g.kh) / 100;
      }
      const base = at(starch, mealNo++);
      if (sweet && base) add(sweet, open * SWEET_SHARE);
      add(base ?? sweet, open);
    }
    return { ...m, items };
  });
  return { ...plan, meals };
}

/** Zustand vom letzten Tag vor dem Wiegen → Auffüll-Plan oder kurzer Hinweis. */
export function refuelFor(profile: FighterProfile, before: FightWeekState, input?: WeighInInput | null): Refuel {
  const hours = profile.weighInHoursBeforeFight ?? 24;
  const short = (reason: RefuelShortReason): Refuel => ({ kind: 'kurz', reason, hours });
  if (profile.age < WL.minAgeForWeightLoss) return short('jugend');
  if (before.kind === 'kein-cut' || before.kind === 'zu-schwer') return short('gesperrt');
  if (before.kind !== 'ok') return short('unbekannt');
  const { weight } = before.basis;
  if (!weight.cutStages) return short('kein-cut');
  const daysBefore = weighInDaysBefore(profile);
  const wanted = clockHours(input?.time);
  const clock = wanted !== null && clockFits(wanted, hours, daysBefore) ? wanted : null;
  const startKg = weight.currentKg;
  const kg = input?.kg ?? null;
  const status = kg === null ? 'fehlt' : kg >= startKg ? 'zu-hoch' : kg < startKg * (1 - R.implausibleLossPercent / 100) ? 'zu-niedrig' : 'ok';
  const real = status === 'ok' ? kg! : null;
  const stages = real === null ? weight.cutStages : stagesFromWeight(startKg, real, weight.cutStages);
  const maxWater = smallCutOnly(profile) ? F.checkTolerancePercent : before.basis.limit.acute.dehydrationMaxPercent;
  const plan = refuelAmounts({ startKg, weighInKg: real ?? weight.targetKg, hours, daysBefore, stages, clock });
  return { kind: 'plan', plan: withFoods(plan, profile), timeMismatch: wanted !== null && clock === null, weight: status, tooDry: real !== null && stages.waterPercent > maxWater + 0.05 };
}
