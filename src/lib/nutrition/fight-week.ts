// Ernährung in der Kampfwoche (Schritt 6.3): Der Code rechnet je Tag Kohlenhydrate, Ballaststoffe, Natrium und
// Trinkmenge – die KI wählt danach nur Lebensmittel. Plan: docs/plan-schritt6-weightcut.md, Abschnitt 3.
// Grundlage ist das Gewicht zu Beginn der Kampfwoche; es bleibt fest, damit der Plan nicht täglich wechselt.

import { DIARY } from '@/config/diary-config';
import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { foodsForProfile } from '@/data/foods';
import { lessWater, type CarbStep } from '@/lib/calc/cut-stages';
import { fightDates, shiftIso, weighInDayOpen } from '@/lib/calc/fight-dates';
import { calcPlanBasis, calcPlanBasisNoFight, type PlanBasis } from '@/lib/calc/plan-basis';
import { calcPhases } from '@/lib/training/phases';
import type { DisplayPlan } from '@/lib/training/plan-schema';
import type { WeightProgress } from '@/lib/weight/progress';
import type { FighterProfile, Weekday } from '@/types/profile';

import { extraSessionsOn, nutritionWeek, type DaySession, type NutritionDay, type NutritionWeek } from './day-targets';
import { examplePlan } from './example-plan';
import { refuelFor, type Refuel, type WeighInInput } from './refuel';
import { scaledDayErrors } from './validate-plan';
import { num, t } from '@/i18n';

const F = WL.fightWeekFood;
const WEEKDAY_OF: Weekday[] = ['so', 'mo', 'di', 'mi', 'do', 'fr', 'sa'];
export const weekdayOf = (iso: string): Weekday => WEEKDAY_OF[new Date(`${iso}T00:00:00Z`).getUTCDay()];
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const fmt = (n: number) => num(n, { maximumFractionDigits: 1 });

export type FightWeekState =
  /** Kein Kampf oder noch nicht Kampfwoche. */
  | { kind: 'keine' }
  /** Wiegetag oder danach: Auffüllen bis zum Kampf (refuel.ts). */
  | { kind: 'wiegen'; refuel: Refuel }
  /** Aktuelles Gewicht fehlt im Tagebuch. */
  | { kind: 'gewicht-fehlt' }
  /** Gesundheitsfragen noch nicht beantwortet. */
  | { kind: 'fragen'; partner: boolean }
  /** Der Tag des Wiegens ist nicht eindeutig. */
  | { kind: 'wiegetag-fehlt' }
  /** Aktuelles Gewicht zu hoch: Es bräuchte mehr Wasserverlust als sicher ist. Cut abbrechen. */
  | { kind: 'zu-schwer'; kg: number; targetKg: number }
  /** Eine Gesundheitsfrage mit Ja beantwortet: kein Cut-Plan. */
  | { kind: 'kein-cut'; stopped?: boolean }
  | { kind: 'nicht-erreichbar'; basis: PlanBasis }
  /** Mit den erlaubten Lebensmitteln lassen sich die Regeln nicht einhalten. */
  | { kind: 'nicht-planbar' }
  | { kind: 'ok'; week: NutritionWeek; basis: PlanBasis };

/** Kohlenhydrat-Stufe am Tag n vor dem Wiegen. Am ersten ballaststoffarmen Tag höchstens moderat. */
function carbsOn(step: CarbStep, daysBefore: number): CarbStep {
  if (step === 'streng' && daysBefore > WL.cutSteps.carbDays) return 'moderat';
  return step;
}

export function fightWeek(
  profile: FighterProfile,
  todayIso: string,
  trainingPlan?: DisplayPlan | null,
  progress?: WeightProgress | null,
  /** Uhrzeit und Gewicht beim Wiegen (freiwillig), nur für den Auffüll-Plan. */
  weighInInput?: WeighInInput | null,
): FightWeekState {
  const dates = fightDates(profile);
  if (!dates || todayIso < dates.fightWeekStart) return { kind: 'keine' };
  if (weighInDayOpen(profile)) return { kind: 'wiegetag-fehlt' };
  if (todayIso >= dates.weighIn) {
    if (todayIso > profile.fightDate!) return { kind: 'wiegen', refuel: { kind: 'vorbei' } };
    // Der Stand am letzten Tag vor dem Wiegen entscheidet, ob und wie groß der Cut war.
    const latest = progress?.latest && progress.latest.iso < dates.weighIn ? progress.latest : null;
    const before = fightWeek(profile, shiftIso(dates.weighIn, -1), trainingPlan, progress ? { ...progress, latest } : progress);
    return { kind: 'wiegen', refuel: refuelFor(profile, before, weighInInput) };
  }

  const adult = profile.age >= WL.minAgeForWeightLoss;
  const a = progress?.fightWeek;
  const measured =
    adult && a && a.iso >= shiftIso(dates.fightWeekStart, -F.startWindowDays) && a.iso <= todayIso
      ? { iso: a.iso < dates.fightWeekStart ? dates.fightWeekStart : a.iso, kg: a.kg }
      : null;
  const wantsLoss = adult && profile.targetWeightKg !== null && profile.currentWeightKg > profile.targetWeightKg;
  if (!measured && wantsLoss) return { kind: 'gewicht-fehlt' };
  const start = measured ?? { iso: todayIso, kg: profile.currentWeightKg };

  const at = new Date(`${start.iso}T12:00:00`);
  const weighed = { ...profile, currentWeightKg: start.kg };
  let basis = calcPlanBasis(weighed, at);
  let missingKg = 0;
  if (!basis.targets && !adult) basis = calcPlanBasisNoFight({ ...profile, fightDate: null }, at);
  if (!basis.targets) {
    // Knapp daneben (normale Schwankung): Plan bis zur sicheren Grenze, mit ehrlichem Hinweis.
    const lenientKg = Math.round(start.kg * (1 - DIARY.toleranceShare) * 10) / 10;
    const lenient = calcPlanBasis({ ...weighed, currentWeightKg: lenientKg }, at);
    if (!lenient.targets) return { kind: 'nicht-erreichbar', basis };
    basis = lenient;
    missingKg = start.kg - lenientKg;
  }

  let stages = basis.weight.cutStages;
  /** Am letzten Tag laut Tagebuch gar kein Wasserverlust mehr nötig. */
  let waterDone = false;
  if (stages && progress?.cutHealthOk === false) return progress.cutStopped ? { kind: 'kein-cut', stopped: true } : { kind: 'kein-cut' };
  if (stages && progress?.cutHealthOk !== true) return { kind: 'fragen', partner: stages.waterPercent > 0 };

  // Kontrolle in den letzten Tagen: Was fehlt, dürfte höchstens der sichere Wasserverlust decken.
  const latest = progress?.latest;
  const left = daysBetween(todayIso, dates.weighIn);
  if (stages && latest && latest.iso > start.iso && daysBetween(latest.iso, todayIso) <= 1 && left <= F.checkFromDays) {
    const n = daysBetween(latest.iso, dates.weighIn);
    const open = stages.gutPercent * Math.min(1, n / WL.cutSteps.gutDays) + stages.carbsPercent * Math.min(1, n / WL.cutSteps.carbDays);
    const water = stages.waterPercent > 0 ? basis.limit.acute.dehydrationMaxPercent : F.checkTolerancePercent;
    const maxKg = basis.weight.targetKg + (start.kg * (open * (F.checkOpenShare[n - 1] ?? 1) + water)) / 100;
    if (latest.kg > maxKg + 0.05) return { kind: 'zu-schwer', kg: latest.kg, targetKg: basis.weight.targetKg };
    // Letzter Tag, Gewicht von heute: nur so viel Wasserverlust wie noch nötig, nie mehr als geplant (Prüfung 6.6).
    if (left === 1 && latest.iso === todayIso && stages.waterPercent > 0) {
      const dryKg = (start.kg * open * (F.checkOpenShare[0] ?? 0)) / 100;
      const reduced = lessWater(stages, (Math.max(0, latest.kg - basis.weight.targetKg - dryKg) / start.kg) * 100);
      waterDone = reduced.waterPercent === 0;
      stages = reduced;
      basis = { ...basis, weight: { ...basis.weight, cutStages: reduced } };
    }
  }

  const first = todayIso > start.iso ? todayIso : start.iso;
  const list = Array.from({ length: daysBetween(first, dates.weighIn) }, (_, i) => shiftIso(first, i)).map((date) => {
    const daysBefore = daysBetween(date, dates.weighIn);
    const isCut = stages !== null && daysBefore <= WL.cutSteps.gutDays;
    return { date, day: weekdayOf(date), daysBefore, isCut, carbs: isCut ? carbsOn(stages?.carbs ?? 'normal', daysBefore) : ('normal' as CarbStep) };
  });

  // Mit wenig Kohlenhydraten nur locker trainieren – der Verbrauch wird auch so gerechnet.
  const easy = new Set(list.filter((d) => d.carbs !== 'normal').map((d) => d.day));
  const light = <T extends DaySession>(s: T): T =>
    easy.has(s.day) ? { ...s, intensity: Math.min(s.intensity, F.easyIntensity), durationMin: Math.min(s.durationMin, F.easyMinutes) } : s;
  const extra = trainingPlan ? extraSessionsOn(trainingPlan, calcPhases(profile, start.iso), first) : [];
  const base = nutritionWeek({ ...profile, trainingSessions: profile.trainingSessions.map(light) }, basis, extra.map(light));
  if (!base) return { kind: 'nicht-erreichbar', basis };

  const kg = basis.weight.currentKg;
  const animal = foodsForProfile(profile.nutrition).foods.some((f) => f.gruppe === 'protein' && f.herkunft !== 'pflanzlich');
  const meatOrFish = foodsForProfile(profile.nutrition).foods.some((f) => f.gruppe === 'protein' && !['pflanzlich', 'milch', 'ei'].includes(f.herkunft));
  const ffm = basis.limit.floorFatFreeMassKg;
  const days = list.map((l): NutritionDay => {
    const d = base.days.find((x) => x.day === l.day)!;
    const less = l.daysBefore === 1 && stages !== null && stages.drinkLessPercent > 0;
    const litres = (ml: number) => Math.round(Math.min(ml * kg, F.maxDrinkMl) / 100) / 10;
    const drinkL: [number, number] = less
      ? [litres(F.drinkLessMlPerKg[0]), litres(F.drinkLessMlPerKg[1])]
      : [litres(F.drinkNormalMlPerKg[0]), litres(F.drinkNormalMlPerKg[1])];
    const t = d.targets;
    const wanted = l.carbs === 'streng' ? F.strictCarbsTargetG : l.carbs === 'moderat' ? Math.round(F.moderateCarbsPerKg * kg) : t.carbsG;
    const carbsG = Math.min(t.carbsG, wanted);
    const reduced = carbsG < t.carbsG;
    // Fehlende Kohlenhydrate ersetzen Eiweiß und Fett – Fett bis maxFatPerKg, Kalorien nie unter den Untergrenzen.
    const proteinG = l.carbs === 'streng' && meatOrFish ? Math.max(t.proteinG, Math.round(F.strictProteinPerKg * kg)) : t.proteinG;
    const fixed = 4 * proteinG + 4 * carbsG;
    const floor = Math.max(basis.targets!.kcalFloor, Math.round(WL.minEnergyAvailabilityKcalPerKgFfm * ffm + d.exerciseKcal));
    const kcal = Math.max(floor, Math.min(t.kcal, Math.round(fixed + 9 * F.maxFatPerKg * kg)));
    const targets = reduced ? { kcal, proteinG, carbsG, fatG: Math.round((kcal - fixed) / 9) } : t;
    return {
      ...d,
      targets,
      carbsPerKg: Math.round((carbsG / kg) * 10) / 10,
      fight: {
        date: l.date,
        daysBefore: l.daysBefore,
        carbs: l.carbs,
        drinkL,
        drinkLess: less,
        cut: l.isCut
          ? {
              fiberMaxG: animal ? F.fiberMaxG : F.fiberMaxPlantOnlyG,
              sodiumMg: F.sodiumMg,
              carbsMaxG: l.carbs === 'streng' ? F.strictCarbsMaxG : l.carbs === 'moderat' ? Math.round(F.moderateCarbsMaxPerKg * kg) : null,
            }
          : null,
      },
    };
  });

  const warnings: string[] = [];
  if (stages && stages.highest > 0) {
    const dry = (kg * (stages.gutPercent + stages.carbsPercent + stages.drinkLessPercent)) / 100;
    if (!waterDone) warnings.push(t('Das Ziel ist nicht garantiert. Durch Essen und Trinken allein landest du wahrscheinlich zwischen {0} und {1} kg.', fmt(Math.max(0, kg - dry * F.effectRange[1])), fmt(kg - dry * F.effectRange[0])));
    warnings.push(t('Wieg dich in den letzten {0} Tagen vor dem Wiegen jeden Morgen und trag es ein. Die App sagt dir, wenn du den Cut abbrechen solltest.', F.checkFromDays));
    warnings.push(t('Keine Sauna und kein heißes Bad auf eigene Faust: nur, wenn die App es am letzten Tag freigibt, und nie ohne Fachperson vor Ort. Nie Schwitzanzug, Dampfbad, Abführmittel, Entwässerungsmittel, Erbrechen oder Infusionen.'));
    if (profile.sex === 'female') warnings.push(t('Rund um die Periode kannst du durch Wasser etwa 0,5 kg schwerer sein. Fast alle Studien zum Weightcut wurden mit Männern gemacht. Plane deshalb lieber vorsichtig.'));
  }
  if (waterDone) {
    warnings.push(t('Nach deinem Gewicht von heute brauchst du keinen Wasserverlust mehr. Trink heute normal und schwitz nicht zusätzlich.'));
  }
  if (missingKg > 0) {
    warnings.push(t('Es wird knapp: Du liegst etwas über dem sicheren Bereich. Rechne damit, dass beim Wiegen bis zu {0} kg fehlen können. Versuch das nicht mit mehr Schwitzen auszugleichen, sondern sprich jetzt mit deinem Trainer.', fmt(Math.ceil(missingKg * 10) / 10)));
  }
  if (easy.size > 0) {
    warnings.push(t('An Tagen mit weniger Kohlenhydraten nur locker trainieren, höchstens {0} Minuten. So ist auch dein Essen gerechnet. Du kannst müder und gereizter sein als sonst.', F.easyMinutes));
  }
  if (stages && !animal) {
    warnings.push(t('Mit rein pflanzlichem Essen sind so wenig Ballaststoffe kaum möglich. Der Cut kann deshalb etwas kleiner ausfallen als berechnet.'));
  }
  if (stages && stages.waterPercent > 0) {
    const sweatKg = (kg * stages.sweatPercent) / 100;
    warnings.push(
      sweatKg >= 0.05
        ? t('Dein Ziel braucht etwa {0} % Wasserverlust. Davon kommen etwa {1} kg durch weniger Trinken am letzten Tag und etwa {2} kg durch leichtes Schwitzen am letzten Tag. {3} Mach es nie ohne Fachperson vor Ort und nie mehr, als hier steht.', fmt(stages.waterPercent), fmt((kg * stages.drinkLessPercent) / 100), fmt(sweatKg), (profile.weighInHoursBeforeFight ?? 24) >= WL.heat.minRecoveryHours ? t('Dafür reicht oft lockere Bewegung.') : t('Nur mit lockerer Bewegung: Für Sauna oder heißes Bad ist die Zeit bis zum Kampf zu kurz.'))
        : t('Dein Ziel braucht etwa {0} % Wasserverlust. Er kommt nur durch weniger Trinken am letzten Tag. Nicht zusätzlich schwitzen.', fmt(stages.waterPercent)),
    );
    warnings.push(t('Ab dem letzten Tag nie allein: Eine zweite Person muss bei dir sein.'));
  }

  const maxProtein = Math.max(...days.map((d) => d.targets.proteinG));
  const week: NutritionWeek = {
    ...base,
    days,
    proteinPerMealG: Math.round(maxProtein / base.mealsPerDay),
    warnings,
    fightWeek: { weighIn: dates.weighIn, startKg: start.kg, targetKg: basis.weight.targetKg, cut: stages !== null },
  };

  // Geht das mit den erlaubten Lebensmitteln überhaupt? Der Code probiert es mit einem einfachen Beispiel aus,
  // bevor die KI (und ein Plan aus dem Tageslimit) verbraucht wird.
  if (stages) {
    const example = examplePlan(profile, week);
    const bad = days.some((d) => d.fight!.cut && scaledDayErrors(example.tage.find((t) => t.tag === d.day)!.mahlzeiten, d.targets, kg, d.day, d.fight).length > 0);
    if (bad) return { kind: 'nicht-planbar' };
  }
  return { kind: 'ok', week, basis };
}
