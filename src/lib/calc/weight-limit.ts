// Maximal sicherer Gewichtsverlust (Diät + akuter Cut) nach Studienlage – reiner Code, keine KI.
// Grenzen und Quellen: src/config/weight-loss-config.ts. Die KI bekommt das Ergebnis als harte Vorgabe,
// ihre Antwort wird mit checkPlannedLoss() gegen das Limit geprüft.

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { calcBmr, calcEnergy } from '@/lib/calc/energy';
import { dryCapacity } from '@/lib/calc/cut-stages';
import { findForbiddenTerms } from '@/lib/safety';
import type { Sex, TrainingSession } from '@/types/profile';
import { num, t } from '@/i18n';

export interface LimitInput {
  sex: Sex;
  age: number;
  heightCm: number;
  /** Aktuelles Gewicht (gut hydriert, morgens). */
  weightKg: number;
  /** Gemessenes Körperfett in %, oder null (dann Schätzung nach Deurenberg). */
  bodyFatPercent: number | null;
  /** Ganze Tage bis zum Wiegen. */
  daysToWeighIn: number;
  /** Stunden zwischen Wiegen und Kampf. */
  recoveryHours: number;
  trainingSessions: TrainingSession[];
}

export interface LimitOptions {
  /** Energie-Untergrenzen (Grundumsatz, Energieverfügbarkeit) anwenden. Standard: ja. */
  energyLimits?: boolean;
}

/** Zusätzliche Vorgaben für die Prüfung eines geplanten Abnehmplans. */
export interface PlanCheckOptions extends LimitOptions {
  /** Anfänger/Wiedereinstieg: nur bis zur Stufe „empfohlen“ (Diät pro Woche und akuter Cut). */
  recommendedOnly?: boolean;
}

export type WeekLimitReason = 'rate' | 'fat' | 'minWeight' | 'energy' | 'recommended' | 'plan';

export interface WeekRow {
  week: number;
  startKg: number;
  lossKg: number;
  endKg: number;
  fatKg: number;
  /** Tagesdefizit in kcal. */
  deficitKcal: number;
  /** Zufuhr an Ruhetagen (kcal). */
  intakeRestDayKcal: number;
  /** Untergrenze der Zufuhr an Ruhetagen (Grundumsatz bzw. Energieverfügbarkeit). */
  intakeFloorKcal: number;
  /** Energieverfügbarkeit in kcal pro kg Magermasse. */
  energyAvailability: number;
  /** Was die Rate in dieser Woche begrenzt hat. */
  limitedBy: WeekLimitReason;
}

export interface ChronicLimit {
  weeks: number;
  maxWeeklyPercent: number;
  recommendedKg: number;
  maxKg: number;
  recommendedWeeks: WeekRow[];
  maxWeeks: WeekRow[];
}

export interface AcuteLimit {
  /** Höchster Cut, wenn er nicht nötig, aber gewünscht ist. */
  voluntaryPercent: number;
  /** Höchster Cut ohne Wasserverlust. */
  recommendedPercent: number;
  maxPercent: number;
  dehydrationMaxPercent: number;
  /** true = weniger als 7 Tage bis zum Wiegen, Grenze nach verbleibender Zeit greift. */
  limitedByTimeLeft: boolean;
  recommendedKg: number;
  maxKg: number;
}

export interface WeightLossLimit {
  /** Leer = Eingaben gültig. Sonst sind alle Werte 0 und es darf kein Plan entstehen. */
  errors: string[];
  warnings: string[];
  /** Unter 18: keine Abnehm- und Weightcut-Pläne. */
  minor: boolean;
  /** Unter 14: zusätzlicher Hinweis an Eltern und Trainer. */
  child: boolean;
  bodyFat: { fraction: number; measured: boolean };
  fatMassKg: number;
  fatFreeMassKg: number;
  /** Magermasse für die Energie-Untergrenzen (ohne Messung vorsichtiger, siehe WL.cautiousBodyFatForFloors). */
  floorFatFreeMassKg: number;
  /** Harte Untergrenze für das Gewicht nach der chronischen Phase. */
  minWeightKg: number;
  chronic: ChronicLimit;
  acute: AcuteLimit;
  total: { recommendedKg: number; maxKg: number; recommendedPercent: number; maxPercent: number };
}

// ---------- Helfer ----------

/** Körperfett-Schätzung nach Deurenberg (1991), als Anteil (0–1). */
export function estimateBodyFatDeurenberg(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  const bmi = weightKg / (heightCm / 100) ** 2;
  const percent = 1.2 * bmi + 0.23 * age - 10.8 * (sex === 'male' ? 1 : 0) - 5.4;
  return Math.min(0.7, Math.max(0.03, percent / 100));
}

/** Prüft die Eingaben; gibt deutsche Fehlermeldungen zurück (leer = gültig). */
export function checkLimitInput(input: LimitInput): string[] {
  const errors: string[] = [];
  const num = (v: unknown, label: string, min: number, max: number) => {
    if (typeof v !== 'number' || !Number.isFinite(v)) errors.push(t('{0}: bitte eine Zahl eingeben.', label));
    else if (v < min || v > max) errors.push(t('{0}: bitte einen Wert zwischen {1} und {2} eingeben.', label, min, max));
  };
  if (input.sex !== 'male' && input.sex !== 'female') errors.push(t('Geschlecht: bitte auswählen.'));
  num(input.age, t('Alter'), 12, 80);
  num(input.heightCm, t('Größe'), 120, 230);
  num(input.weightKg, t('Gewicht'), 35, 200);
  num(input.daysToWeighIn, t('Tage bis zum Wiegen'), 0, 3650);
  num(input.recoveryHours, t('Stunden zwischen Wiegen und Kampf'), 0, 1000);
  if (input.bodyFatPercent !== null) {
    num(input.bodyFatPercent, t('Körperfett'), WL.bodyFatInputRange.min, WL.bodyFatInputRange.max);
  }
  if (!Array.isArray(input.trainingSessions)) errors.push(t('Trainingseinheiten fehlen.'));
  return errors;
}

function rowFor<T extends { minHours: number }>(table: readonly T[], hours: number): T {
  return table.find((r) => hours >= r.minHours) ?? table[table.length - 1];
}

/** Akute Grenze nach verbleibender Zeit bis zum Wiegen (in %), linear interpoliert. */
export function acuteTimeLeftPercent(hoursLeft: number): number {
  const t = WL.acuteByTimeLeft;
  if (hoursLeft <= t[0].hours) return t[0].percent;
  for (let i = 1; i < t.length; i++) {
    if (hoursLeft <= t[i].hours) {
      const a = t[i - 1];
      const b = t[i];
      return a.percent + ((hoursLeft - a.hours) / (b.hours - a.hours)) * (b.percent - a.percent);
    }
  }
  return t[t.length - 1].percent;
}

/** Akute Grenzen in % (ohne Alters-Regel). */
export function acutePercents(recoveryHours: number, daysToWeighIn: number) {
  const byR = rowFor(WL.acuteByRecovery, recoveryHours);
  const dehydration = rowFor(WL.dehydrationByRecovery, recoveryHours).max;
  if (daysToWeighIn >= WL.fightWeekDays) {
    return { voluntary: byR.voluntary, recommended: byR.recommended, max: byR.max, dehydration, limitedByTimeLeft: false };
  }
  const cap = acuteTimeLeftPercent(Math.max(0, daysToWeighIn) * 24);
  // In wenigen Tagen wirken Ballaststoffe und Kohlenhydrate nur teilweise – das darf nicht über Wasser ausgeglichen werden.
  const steps = dryCapacity(recoveryHours, daysToWeighIn);
  const dry = steps.gut + steps.strict;
  const water = Math.min(dehydration, cap);
  return {
    voluntary: Math.min(byR.voluntary, cap, dry),
    recommended: Math.min(byR.recommended, cap, dry),
    max: Math.min(byR.max, cap, dry + water),
    dehydration: water,
    limitedByTimeLeft: true,
  };
}

/** Anzahl Wochen der chronischen Phase (vor der Kampfwoche). */
export function chronicWeeks(daysToWeighIn: number): number {
  return daysToWeighIn >= WL.fightWeekDays ? Math.floor((daysToWeighIn - WL.fightWeekDays) / 7) : 0;
}

// ---------- chronische Phase: Woche für Woche ----------

interface SimContext {
  input: LimitInput;
  fatFreeMassKg: number;
  floorFatFreeMassKg: number;
  minWeightKg: number;
  maxWeeklyPercent: number;
  energyLimits: boolean;
}

/** Energiegrenzen einer Woche: höchstes Tagesdefizit und Untergrenze der Zufuhr. */
function energyCaps(ctx: SimContext, bm: number) {
  const { input, floorFatFreeMassKg: ffm } = ctx;
  const energy = calcEnergy(bm, input.heightCm, input.age, input.sex, input.trainingSessions);
  // Grundumsatz: Mifflin-St Jeor oder Cunningham (500 + 22·FFM) – der höhere Wert gilt.
  const bmr = Math.max(calcBmr(bm, input.heightCm, input.age, input.sex), 500 + 22 * ffm);
  // Zufuhr am Ruhetag muss >= Grundumsatz und >= 30 kcal/kg FFM (Energieverfügbarkeit) sein.
  // An Trainingstagen gilt dasselbe, weil der Trainingsverbrauch zusätzlich gegessen wird.
  const intakeFloor = Math.max(bmr, WL.minEnergyAvailabilityKcalPerKgFfm * ffm);
  return { restDayTdee: energy.restDayTdee, intakeFloor, maxDeficit: Math.max(0, energy.restDayTdee - intakeFloor) };
}

/** Größtmögliche Abnahme in einer Woche bei Gewicht bm und Fettmasse fm. */
function weekMax(ctx: SimContext, bm: number, fm: number): { kg: number; reason: WeekLimitReason } {
  const candidates: { kg: number; reason: WeekLimitReason }[] = [
    { kg: (ctx.maxWeeklyPercent / 100) * bm, reason: 'rate' },
    { kg: (WL.alpertKcalPerKgFatPerDay * Math.max(0, fm) * 7) / WL.kcalPerKg, reason: 'fat' },
    { kg: bm - ctx.minWeightKg, reason: 'minWeight' },
  ];
  if (ctx.energyLimits) {
    candidates.push({ kg: (energyCaps(ctx, bm).maxDeficit * 7) / WL.kcalPerKg, reason: 'energy' });
  }
  const best = candidates.reduce((a, b) => (b.kg < a.kg ? b : a));
  return { kg: Math.max(0, best.kg), reason: best.reason };
}

function makeRow(ctx: SimContext, week: number, bm: number, fm: number, lossKg: number, reason: WeekLimitReason): WeekRow {
  const caps = energyCaps(ctx, bm);
  const deficit = (lossKg * WL.kcalPerKg) / 7;
  const intake = caps.restDayTdee - deficit;
  return {
    week,
    startKg: bm,
    lossKg,
    endKg: bm - lossKg,
    fatKg: fm,
    deficitKcal: deficit,
    intakeRestDayKcal: intake,
    intakeFloorKcal: caps.intakeFloor,
    energyAvailability: intake / ctx.floorFatFreeMassKg,
    limitedBy: reason,
  };
}

/**
 * Simuliert die chronische Phase. rate(bm, fm, max) bestimmt die Abnahme pro Woche
 * (nie mehr als max). FFM bleibt konstant, verloren wird Fettmasse.
 */
function simulate(
  ctx: SimContext,
  weeks: number,
  rate: (bm: number, fm: number, max: { kg: number; reason: WeekLimitReason }) => { kg: number; reason: WeekLimitReason },
): WeekRow[] {
  const rows: WeekRow[] = [];
  let bm = ctx.input.weightKg;
  let fm = bm - ctx.fatFreeMassKg;
  for (let w = 1; w <= weeks; w++) {
    const max = weekMax(ctx, bm, fm);
    const r = rate(bm, fm, max);
    const kg = Math.max(0, Math.min(r.kg, max.kg));
    rows.push(makeRow(ctx, w, bm, fm, kg, kg < max.kg ? r.reason : max.reason));
    bm -= kg;
    fm -= kg;
  }
  return rows;
}

const sumLoss = (rows: WeekRow[]) => rows.reduce((s, r) => s + r.lossKg, 0);

function emptyLimit(errors: string[], input: LimitInput): WeightLossLimit {
  return {
    errors,
    warnings: [],
    minor: typeof input.age === 'number' && input.age < WL.minAgeForWeightLoss,
    child: typeof input.age === 'number' && input.age < WL.childAge,
    bodyFat: { fraction: 0, measured: false },
    fatMassKg: 0,
    fatFreeMassKg: 0,
    floorFatFreeMassKg: 0,
    minWeightKg: 0,
    chronic: { weeks: 0, maxWeeklyPercent: 0, recommendedKg: 0, maxKg: 0, recommendedWeeks: [], maxWeeks: [] },
    acute: {
      voluntaryPercent: 0,
      recommendedPercent: 0,
      maxPercent: 0,
      dehydrationMaxPercent: 0,
      limitedByTimeLeft: false,
      recommendedKg: 0,
      maxKg: 0,
    },
    total: { recommendedKg: 0, maxKg: 0, recommendedPercent: 0, maxPercent: 0 },
  };
}

// ---------- Hauptfunktion ----------

export function calcWeightLossLimit(input: LimitInput, options: LimitOptions = {}): WeightLossLimit {
  const errors = checkLimitInput(input);
  if (errors.length > 0) return emptyLimit(errors, input);

  const energyLimits = options.energyLimits ?? true;
  const bm0 = input.weightKg;
  const minor = input.age < WL.minAgeForWeightLoss;
  const child = input.age < WL.childAge;
  const warnings: string[] = [];

  const measured = input.bodyFatPercent !== null;
  const kf = measured ? input.bodyFatPercent! / 100 : estimateBodyFatDeurenberg(bm0, input.heightCm, input.age, input.sex);
  const fm0 = bm0 * kf;
  const ffm = bm0 - fm0;
  const floorFfm = measured ? ffm : Math.max(ffm, bm0 * (1 - WL.cautiousBodyFatForFloors[input.sex]));
  const minBodyFat = WL.minBodyFat[input.sex];
  const minWeightKg = ffm / (1 - minBodyFat);

  if (!measured) {
    warnings.push(
      t('Dein Körperfett wurde geschätzt. Bei muskulösen Athleten ist die Schätzung oft zu hoch – deshalb rechnen wir vorsichtiger (höchstens 1 % pro Woche). Ein gemessener Wert macht das Ergebnis genauer.'),
    );
  }
  if (kf <= minBodyFat) {
    warnings.push(
      t('Dein Körperfett ({0} %) liegt schon an oder unter der Untergrenze von {1} % – über die Ernährung ist kein weiterer Fettverlust sicher möglich.', num(kf * 100, { maximumFractionDigits: 1 }), minBodyFat * 100),
    );
  }

  const ctx: SimContext = {
    input,
    fatFreeMassKg: ffm,
    floorFatFreeMassKg: floorFfm,
    minWeightKg,
    maxWeeklyPercent: measured ? WL.maxWeeklyPercentMeasured : WL.maxWeeklyPercentEstimated,
    energyLimits,
  };

  // Unter 18: keine Abnehm- und Weightcut-Pläne (Entscheidung Ole, 20.12.2026).
  const weeks = minor ? 0 : chronicWeeks(input.daysToWeighIn);
  const maxWeeks = simulate(ctx, weeks, (_bm, _fm, max) => max);
  const recommendedWeeks = simulate(ctx, weeks, (bm) => ({ kg: (WL.recommendedWeeklyPercent / 100) * bm, reason: 'recommended' }));
  const chronicMax = sumLoss(maxWeeks);
  const chronicRec = sumLoss(recommendedWeeks);

  const p = minor
    ? { voluntary: 0, recommended: 0, max: 0, dehydration: 0, limitedByTimeLeft: false }
    : acutePercents(input.recoveryHours, input.daysToWeighIn);
  const acuteRecKg = ((bm0 - chronicRec) * p.recommended) / 100;
  const acuteMaxKg = ((bm0 - chronicMax) * p.max) / 100;

  const totalRec = chronicRec + acuteRecKg;
  const totalMax = chronicMax + acuteMaxKg;

  return {
    errors: [],
    warnings,
    minor,
    child,
    bodyFat: { fraction: kf, measured },
    fatMassKg: fm0,
    fatFreeMassKg: ffm,
    floorFatFreeMassKg: floorFfm,
    minWeightKg,
    chronic: {
      weeks,
      maxWeeklyPercent: ctx.maxWeeklyPercent,
      recommendedKg: chronicRec,
      maxKg: chronicMax,
      recommendedWeeks,
      maxWeeks,
    },
    acute: {
      voluntaryPercent: p.voluntary,
      recommendedPercent: p.recommended,
      maxPercent: p.max,
      dehydrationMaxPercent: p.dehydration,
      limitedByTimeLeft: p.limitedByTimeLeft,
      recommendedKg: acuteRecKg,
      maxKg: acuteMaxKg,
    },
    total: {
      recommendedKg: totalRec,
      maxKg: totalMax,
      recommendedPercent: (totalRec / bm0) * 100,
      maxPercent: (totalMax / bm0) * 100,
    },
  };
}

// ---------- Plan innerhalb des Limits ----------

/**
 * Wochenplan für genau `lossKg` über die chronische Phase: jede Woche derselbe Anteil s
 * der in dieser Woche erlaubten Höchstabnahme – so bleibt jede Woche unter ihrer Grenze.
 */
export function planChronic(input: LimitInput, lossKg: number, options: LimitOptions = {}): WeekRow[] {
  const limit = calcWeightLossLimit(input, options);
  if (limit.errors.length > 0 || limit.chronic.weeks === 0 || lossKg <= 0) return [];
  const ctx: SimContext = {
    input,
    fatFreeMassKg: limit.fatFreeMassKg,
    floorFatFreeMassKg: limit.floorFatFreeMassKg,
    minWeightKg: limit.minWeightKg,
    maxWeeklyPercent: limit.chronic.maxWeeklyPercent,
    energyLimits: options.energyLimits ?? true,
  };
  const target = Math.min(lossKg, limit.chronic.maxKg);
  const run = (s: number) => simulate(ctx, limit.chronic.weeks, (_bm, _fm, max) => ({ kg: s * max.kg, reason: 'plan' }));
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (sumLoss(run(mid)) < target) lo = mid;
    else hi = mid;
  }
  return run(hi);
}

/** Wo liegt das Ziel? none = nichts abzunehmen. */
export type TargetLevel = 'none' | 'recommended' | 'maximal' | 'over';

export function classifyLoss(limit: WeightLossLimit, lossKg: number, cutAllowed: boolean): TargetLevel {
  if (lossKg <= 0) return 'none';
  const rec = limit.chronic.recommendedKg + (cutAllowed ? limit.acute.recommendedKg : 0);
  const max = limit.chronic.maxKg + (cutAllowed ? limit.acute.maxKg : 0);
  if (lossKg <= rec + 1e-9) return 'recommended';
  if (lossKg <= max + 1e-9) return 'maximal';
  return 'over';
}

/** So weit im Voraus wird gesucht (2 Jahre). */
const MAX_SEARCH_DAYS = 731;

/**
 * Erster Tag ab `from`, an dem ok(d) gilt; null = auch in 2 Jahren nicht. Suche durch Halbieren – möglich,
 * weil mehr Tage die Grenze nie kleiner machen (geprüft in den Tests). Tag für Tag wäre auf dem Handy zu langsam.
 */
export function firstDay(from: number, ok: (day: number) => boolean): number | null {
  let lo = Math.max(0, from);
  let hi = MAX_SEARCH_DAYS;
  if (lo > hi || !ok(hi)) return null;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (ok(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

/** Wie viele Tage bis zum Wiegen wären mindestens nötig? null = auch in 2 Jahren nicht. */
export function daysNeeded(input: LimitInput, lossKg: number, cutAllowed: boolean, options: LimitOptions = {}): number | null {
  return firstDay(input.daysToWeighIn, (d) => {
    const l = calcWeightLossLimit({ ...input, daysToWeighIn: d }, options);
    return l.errors.length === 0 && classifyLoss(l, lossKg, cutAllowed) !== 'over';
  });
}

// ---------- Prüfung einer geplanten Abnahme (z. B. KI-Antwort) ----------

export interface PlannedLoss {
  /** Abnahme pro Woche der chronischen Phase, in kg. */
  weeklyLossKg: number[];
  /** Akuter Anteil in der Kampfwoche, in kg. */
  acuteKg: number;
  /** Davon über Dehydrierung, in % vom Gewicht zu Beginn der Kampfwoche. */
  dehydrationPercent?: number;
  /** Gesamter Text der Antwort (wird auf verbotene Methoden geprüft). */
  text?: string;
}

/** Gibt deutsche Fehlersätze zurück; leer = Plan hält das Limit ein. */
export function checkPlannedLoss(planned: PlannedLoss, input: LimitInput, options: PlanCheckOptions = {}): string[] {
  const errors: string[] = [];
  const tol = 0.05;
  const limit = calcWeightLossLimit(input, options);
  if (limit.errors.length > 0) return [t('Ungültige Eingaben – es darf kein Plan erstellt werden.')];
  const ctx: SimContext = {
    input,
    fatFreeMassKg: limit.fatFreeMassKg,
    floorFatFreeMassKg: limit.floorFatFreeMassKg,
    minWeightKg: limit.minWeightKg,
    maxWeeklyPercent: limit.chronic.maxWeeklyPercent,
    energyLimits: options.energyLimits ?? true,
  };
  const startKg = input.weightKg;

  if (planned.weeklyLossKg.length > limit.chronic.weeks) {
    errors.push(t('Höchstens {0} Wochen Diät vor der Kampfwoche, geplant sind {1}.', limit.chronic.weeks, planned.weeklyLossKg.length));
  }
  let bm = startKg;
  let fm = startKg - limit.fatFreeMassKg;
  planned.weeklyLossKg.forEach((kg, i) => {
    if (!Number.isFinite(kg) || kg < 0) {
      errors.push(t('Woche {0}: ungültige Abnahme.', i + 1));
      return;
    }
    const max = i < limit.chronic.weeks ? weekMax(ctx, bm, fm).kg : 0;
    const allowed = options.recommendedOnly ? Math.min(max, (WL.recommendedWeeklyPercent / 100) * bm) : max;
    if (kg > allowed + tol) {
      errors.push(t('Woche {0}: {1} kg geplant, erlaubt sind höchstens {2} kg.', i + 1, kg.toFixed(2), allowed.toFixed(2)));
    }
    bm -= kg;
    fm -= kg;
  });
  // Nur wenn die Diät selbst unter das Mindestgewicht führen würde (liegt man schon darunter, ist Diät-Abnahme ohnehin 0).
  const dietSum = planned.weeklyLossKg.reduce((x, y) => x + y, 0);
  if (dietSum > tol && bm < limit.minWeightKg - tol) {
    errors.push(t('Das Gewicht vor der Kampfwoche läge unter dem Mindestgewicht von {0} kg.', limit.minWeightKg.toFixed(1)));
  }
  const acutePercent = options.recommendedOnly ? limit.acute.recommendedPercent : limit.acute.maxPercent;
  const acuteMax = (bm * acutePercent) / 100;
  if (planned.acuteKg > acuteMax + tol) {
    errors.push(t('Akuter Cut: {0} kg geplant, erlaubt sind höchstens {1} kg ({2} %).', planned.acuteKg.toFixed(2), acuteMax.toFixed(2), acutePercent));
  }
  if ((planned.dehydrationPercent ?? 0) > limit.acute.dehydrationMaxPercent + 1e-9) {
    errors.push(t('Dehydrierung: höchstens {0} % erlaubt.', limit.acute.dehydrationMaxPercent));
  }
  const total = planned.weeklyLossKg.reduce((a, b) => a + b, 0) + planned.acuteKg;
  const totalMax = options.recommendedOnly ? limit.total.recommendedKg : limit.total.maxKg;
  if (total > totalMax + tol) {
    errors.push(t('Insgesamt {0} kg geplant, erlaubt sind höchstens {1} kg.', total.toFixed(2), totalMax.toFixed(2)));
  }
  if (planned.text) {
    const forbidden = findForbiddenTerms(planned.text);
    if (forbidden.length > 0) errors.push(t('Verbotene Methoden gefunden ({0}).', forbidden.join(', ')));
  }
  return errors;
}
