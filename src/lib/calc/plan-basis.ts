// Herzstück "Code rechnet": prüft, ob das Ziel sicher erreichbar ist, und berechnet
// Gewichtskurve, Kalorien- und Makroziele. Die KI bekommt das Ergebnis als feste Vorgabe.

import { NUTRITION, SAFETY } from '@/config/safety-config';
import { calcEnergy, type EnergyResult } from '@/lib/calc/energy';
import { calcMacros, type DayTargets } from '@/lib/calc/macros';
import { formatGermanDate } from '@/lib/profile-validation';
import type { FighterProfile } from '@/types/profile';

const DAY_MS = 24 * 60 * 60 * 1000;

export type PlanStatus = 'ok' | 'warning' | 'rejected';

export interface PlanMessage {
  level: 'info' | 'warning' | 'error';
  text: string;
}

export interface WeightPoint {
  date: string; // ISO
  weightKg: number;
  label?: string;
}

export interface PlanBasis {
  status: PlanStatus;
  messages: PlanMessage[];
  recommendations: string[];
  mode: 'loss' | 'maintain';
  dates: { today: string; dietPhaseEnd: string; weighIn: string; fight: string };
  daysToWeighIn: number;
  energy: EnergyResult;
  weight: {
    currentKg: number;
    targetKg: number;
    totalLossKg: number;
    dietLossKg: number;
    waterCutKg: number;
    maxWaterCutKg: number;
    maxWaterCutPercent: number;
    weeklyRateKg: number;
    maxWeeklyLossKg: number;
    /** true = Cut wäre nicht nötig, wurde aber bewusst gewählt. */
    waterCutVoluntary: boolean;
  };
  /** null, wenn der Plan abgelehnt wurde. */
  targets: {
    trainingDay: DayTargets;
    restDay: DayTargets;
    dailyDeficitKcal: number;
    kcalFloor: number;
  } | null;
  curve: WeightPoint[];
}

// ---------- kleine Helfer ----------

const round1 = (n: number) => Math.round(n * 10) / 10;
const ceil1 = (n: number) => Math.ceil(n * 10 - 1e-9) / 10;
// Grenzwerte werden immer ABgerundet, damit Rundung sie nie überschreitet.
const floor1 = (n: number) => Math.floor(n * 10 + 1e-9) / 10;
const floor2 = (n: number) => Math.floor(n * 100 + 1e-9) / 100;
const fmt = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 1 });
const fmt2 = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 2 });

function isoToMs(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function msToIso(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function localIso(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

/** Erlaubter Wasser-Cut in % – abhängig von Alter, Wunsch und Zeit zwischen Wiegen und Kampf. */
export function maxWaterCutPercent(profile: FighterProfile): number {
  if (!profile.weightCutWanted || profile.age < SAFETY.minAgeForWaterCut) return 0;
  const rule = SAFETY.maxWaterCutPercentByRecovery.find((r) => profile.weighInHoursBeforeFight >= r.minHours);
  return rule ? rule.percent : 0;
}

// ---------- Hauptfunktion ----------

export function calcPlanBasis(profile: FighterProfile, today: Date = new Date()): PlanBasis {
  const messages: PlanMessage[] = [];
  const recommendations: string[] = [];

  const current = profile.currentWeightKg;
  const target = profile.targetWeightKg;
  const minor = profile.age < 18;

  // Termine
  const todayIso = localIso(today);
  const todayMs = isoToMs(todayIso);
  const fightMs = isoToMs(profile.fightDate);
  const weighInDaysBeforeFight = Math.round(profile.weighInHoursBeforeFight / 24);
  const weighInMs = fightMs - weighInDaysBeforeFight * DAY_MS;
  const daysToWeighIn = Math.round((weighInMs - todayMs) / DAY_MS);

  const energy = calcEnergy(current, profile.heightCm, profile.age, profile.sex, profile.trainingSessions);
  const kcalFloor = Math.round(
    Math.max(SAFETY.minDailyKcal[profile.sex], energy.bmr * SAFETY.minKcalFactorOfBmr),
  );

  // Erlaubte Raten
  const weeklyPercent = minor ? SAFETY.maxWeeklyLossPercentMinor : SAFETY.maxWeeklyLossPercentAdult;
  const maxDeficit = Math.max(0, Math.min(SAFETY.maxDailyDeficitKcal, energy.restDayTdee - kcalFloor));
  const maxWeeklyLossKg = floor2(
    Math.min((weeklyPercent / 100) * target, (maxDeficit * 7) / NUTRITION.kcalPerKg),
  );
  const waterPercent = maxWaterCutPercent(profile);
  const maxWaterCutKg = floor1((target * waterPercent) / 100);

  const totalLossKg = round1(Math.max(0, current - target));
  const mode: PlanBasis['mode'] = totalLossKg >= 0.3 ? 'loss' : 'maintain';

  const base = {
    mode,
    daysToWeighIn,
    energy,
    dates: {
      today: todayIso,
      dietPhaseEnd: msToIso(weighInMs),
      weighIn: msToIso(weighInMs),
      fight: profile.fightDate,
    },
  };
  const weightInfo = {
    currentKg: current,
    targetKg: target,
    totalLossKg,
    dietLossKg: 0,
    waterCutKg: 0,
    maxWaterCutKg,
    maxWaterCutPercent: waterPercent,
    weeklyRateKg: 0,
    maxWeeklyLossKg,
    waterCutVoluntary: false,
  };

  const reject = (): PlanBasis => ({
    ...base,
    status: 'rejected',
    messages,
    recommendations,
    weight: weightInfo,
    targets: null,
    curve: [],
  });

  // 1) Zeitpunkt
  if (daysToWeighIn < 1) {
    messages.push({ level: 'error', text: 'Das Wiegen ist heute oder schon vorbei – dafür kann kein Plan erstellt werden.' });
    return reject();
  }

  // 2) Zielgewicht gesund?
  const heightM = profile.heightCm / 100;
  const targetBmi = target / (heightM * heightM);
  if (targetBmi < SAFETY.minTargetBmi) {
    const minWeight = ceil1(SAFETY.minTargetBmi * heightM * heightM);
    messages.push({
      level: 'error',
      text: `Dein Zielgewicht ergibt einen BMI von ${fmt(round1(targetBmi))} – das ist unter dem Mindestwert von ${fmt(SAFETY.minTargetBmi)}.`,
    });
    recommendations.push(
      `Wähle eine Gewichtsklasse mit einem Limit von mindestens ${fmt(minWeight)} kg.`,
    );
    return reject();
  }

  // 3) Gewicht halten (bereits am oder unter dem Ziel)
  if (mode === 'maintain') {
    const under = round1(target - current);
    messages.push({
      level: 'info',
      text:
        under > 0
          ? `Du liegst bereits ${fmt(under)} kg unter deinem Zielgewicht – kein Abnehmen nötig. Wir planen auf Gewicht halten und volle Leistung.`
          : 'Du bist bereits auf deinem Zielgewicht. Wir planen auf Gewicht halten und volle Leistung.',
    });
    if (profile.weightCutWanted) {
      messages.push({
        level: 'info',
        text: 'Ein Weightcut ist nicht nötig. Da du schon am Ziel bist, müsstest du für einen Weightcut vorher gezielt zunehmen – das plant die App derzeit nicht.',
      });
    }
    if (energy.restDayTdee < kcalFloor) {
      messages.push({
        level: 'warning',
        text: `Dein berechneter Verbrauch an Ruhetagen (${energy.restDayTdee} kcal) liegt unter der Mindestzufuhr von ${kcalFloor} kcal. Wir planen deshalb mit der Mindestzufuhr – besprich das am besten mit einer Fachperson.`,
      });
    }
    // Auch beim Halten nie unter der Mindestzufuhr.
    const trainingDay = calcMacros(Math.max(kcalFloor, energy.trainingDayTdee), current, false);
    const restDay = calcMacros(Math.max(kcalFloor, energy.restDayTdee), current, false);
    return {
      ...base,
      status: 'ok',
      messages,
      recommendations,
      weight: weightInfo,
      targets: { trainingDay, restDay, dailyDeficitKcal: 0, kcalFloor },
      curve: [
        { date: todayIso, weightKg: current, label: 'Heute' },
        { date: msToIso(weighInMs), weightKg: current, label: 'Wiegen' },
      ],
    };
  }

  // 4) Abnehmen: erst nur über Ernährung, sonst mit Wasser-Cut
  const maxDietLossFor = (days: number) => (maxWeeklyLossKg * Math.max(0, days)) / 7;
  const waterDays = Math.min(SAFETY.waterCutPhaseDays, daysToWeighIn);

  let dietDays = daysToWeighIn;
  let waterCutKg = 0;
  let feasible = false;
  let voluntaryCut = false;
  const dietOnlyWeeklyRate = Math.round((totalLossKg / daysToWeighIn) * 7 * 100) / 100;

  if (totalLossKg <= maxDietLossFor(daysToWeighIn) + 1e-9) {
    feasible = true;
    // Freiwilliger Weightcut: Ziel wäre ohne Cut erreichbar, der Nutzer möchte trotzdem einen
    // (z. B. um nach dem Wiegen durch Auffüllen schwerer in den Kampf zu gehen).
    if (profile.weightCutWanted && maxWaterCutKg > 0) {
      const cut = floor1(Math.min(maxWaterCutKg, totalLossKg));
      const restDiet = totalLossKg - cut;
      if (cut > 0 && restDiet <= maxDietLossFor(daysToWeighIn - waterDays) + 1e-9) {
        waterCutKg = cut;
        dietDays = daysToWeighIn - waterDays;
        voluntaryCut = true;
      }
    }
  } else if (maxWaterCutKg > 0) {
    const needWater = ceil1(totalLossKg - maxDietLossFor(daysToWeighIn - waterDays));
    if (needWater <= maxWaterCutKg + 1e-9) {
      feasible = true;
      waterCutKg = needWater;
      dietDays = daysToWeighIn - waterDays;
    }
  }

  if (!feasible) {
    const bestNoWater = maxDietLossFor(daysToWeighIn);
    const bestWithWater = maxWaterCutKg > 0 ? maxDietLossFor(daysToWeighIn - waterDays) + maxWaterCutKg : 0;
    const bestLoss = Math.max(bestNoWater, bestWithWater);
    const reachable = ceil1(current - bestLoss);

    messages.push({
      level: 'error',
      text: `${fmt(totalLossKg)} kg bis zum Wiegen am ${formatGermanDate(msToIso(weighInMs))} sind innerhalb der Sicherheitsgrenzen nicht erreichbar.`,
    });
    if (maxWeeklyLossKg <= 0) {
      messages.push({
        level: 'error',
        text: 'Dein Energiebedarf ist so niedrig, dass ein Kaloriendefizit unter die Mindestzufuhr fallen würde.',
      });
    }
    recommendations.push(
      `Wechsle die Gewichtsklasse: Sicher erreichbar sind bis zum Wiegen etwa ${fmt(reachable)} kg.`,
    );
    if (maxWeeklyLossKg > 0) {
      const dietPart = Math.max(0, totalLossKg - maxWaterCutKg);
      const neededDays =
        Math.ceil((dietPart / maxWeeklyLossKg) * 7) + (maxWaterCutKg > 0 ? SAFETY.waterCutPhaseDays : 0);
      const weeks = Math.ceil(neededDays / 7);
      const earliestFight = msToIso(todayMs + (weeks * 7 + weighInDaysBeforeFight) * DAY_MS);
      recommendations.push(
        `Plane mehr Vorlauf ein: Für ${fmt(totalLossKg)} kg brauchst du etwa ${weeks} Wochen – also einen Kampf frühestens um den ${formatGermanDate(earliestFight)}.`,
      );
    }
    const adultWaterPercent =
      profile.age >= SAFETY.minAgeForWaterCut
        ? (SAFETY.maxWaterCutPercentByRecovery.find((r) => profile.weighInHoursBeforeFight >= r.minHours)?.percent ?? 0)
        : 0;
    if (profile.weightCutWanted && minor) {
      messages.push({ level: 'info', text: 'Unter 18 planen wir grundsätzlich keinen Wasser-Cut.' });
    }
    if (!profile.weightCutWanted && adultWaterPercent > 0) {
      const possibleWater = floor1((target * adultWaterPercent) / 100);
      if (totalLossKg <= maxDietLossFor(daysToWeighIn - waterDays) + possibleWater + 1e-9) {
        recommendations.push(
          `Mit einem kontrollierten Wasser-Cut (max. ${fmt(possibleWater)} kg) wäre dein Ziel erreichbar. Wähle dafür bei „Weightcut“ „Ja“.`,
        );
      }
    }
    return reject();
  }

  // 5) Machbar: Raten, Kalorien, Makros
  const dietLossKg = round1(totalLossKg - waterCutKg);
  const dailyDeficitKcal = dietDays > 0 ? Math.round((dietLossKg * NUTRITION.kcalPerKg) / dietDays) : 0;
  const weeklyRateKg = dietDays > 0 ? Math.round((dietLossKg / dietDays) * 7 * 100) / 100 : 0;
  const dietPhaseEndMs = weighInMs - (waterCutKg > 0 ? waterDays : 0) * DAY_MS;

  const trainingDay = calcMacros(Math.max(kcalFloor, energy.trainingDayTdee - dailyDeficitKcal), current, dailyDeficitKcal > 0);
  const restDay = calcMacros(Math.max(kcalFloor, energy.restDayTdee - dailyDeficitKcal), current, dailyDeficitKcal > 0);

  // Hinweise
  if (maxWeeklyLossKg > 0 && weeklyRateKg >= SAFETY.warnRateShare * maxWeeklyLossKg) {
    messages.push({
      level: 'warning',
      text: `Dein Ziel liegt nahe an der Sicherheitsgrenze (${fmt2(weeklyRateKg)} von max. ${fmt2(maxWeeklyLossKg)} kg pro Woche). Mehr Vorlauf oder eine höhere Gewichtsklasse wären schonender.`,
    });
  }
  if ((totalLossKg / current) * 100 >= SAFETY.warnTotalLossPercent) {
    messages.push({
      level: 'warning',
      text: `Insgesamt ${fmt(totalLossKg)} kg (${fmt(round1((totalLossKg / current) * 100))} % deines Gewichts) sind viel. Prüfe, ob eine höhere Gewichtsklasse sinnvoller ist.`,
    });
  }
  if (trainingDay.carbsG / current < NUTRITION.carbsWarnPerKgTrainingDay && energy.trainingDaysPerWeek > 0) {
    messages.push({
      level: 'warning',
      text: 'An Trainingstagen bleiben wenig Kohlenhydrate übrig – deine Leistung im Training kann leiden.',
    });
  }
  if (voluntaryCut) {
    messages.push({
      level: 'info',
      text: `Gut zu wissen: Dein Zielgewicht wäre auch ohne Weightcut erreichbar (ca. ${fmt2(dietOnlyWeeklyRate)} kg pro Woche über die Ernährung). Du kannst trotzdem einen Weightcut machen – z. B. um nach dem Wiegen durch Auffüllen mit mehr Gewicht in den Kampf zu gehen.`,
    });
    messages.push({
      level: 'info',
      text: `Geplant: ${fmt(waterCutKg)} kg über einen kontrollierten Wasser-Cut in den letzten ${waterDays} Tagen vor dem Wiegen${dietLossKg > 0 ? `, ${fmt(dietLossKg)} kg über die Ernährung – die Diät fällt dadurch sanfter aus` : ' – über die Ernährung musst du nichts abnehmen'}. Möchtest du lieber ohne Cut ins Wiegen gehen, wähle bei „Weightcut“ „Nein“.`,
    });
  } else if (waterCutKg > 0) {
    messages.push({
      level: 'info',
      text: `${fmt(dietLossKg)} kg nimmst du über die Ernährung ab, ${fmt(waterCutKg)} kg über einen kontrollierten Wasser-Cut in den letzten ${waterDays} Tagen vor dem Wiegen.`,
    });
  } else {
    messages.push({ level: 'info', text: `Du erreichst dein Ziel allein über die Ernährung (ca. ${fmt2(weeklyRateKg)} kg pro Woche).` });
    if (profile.weightCutWanted) {
      if (minor) {
        messages.push({ level: 'info', text: 'Unter 18 planen wir grundsätzlich keinen Wasser-Cut.' });
      } else if (waterPercent === 0) {
        messages.push({
          level: 'info',
          text: 'Bei so wenig Zeit zwischen Wiegen und Kampf planen wir keinen Wasser-Cut – der Körper könnte sich nicht rechtzeitig erholen.',
        });
      }
    }
  }

  // Gewichtskurve: Startpunkt, wöchentliche Punkte, Beginn Wasser-Cut, Wiegen
  const dietTargetKg = round1(target + waterCutKg);
  const curve: WeightPoint[] = [{ date: todayIso, weightKg: current, label: 'Heute' }];
  for (let day = 7; day < dietDays; day += 7) {
    curve.push({ date: msToIso(todayMs + day * DAY_MS), weightKg: round1(current - (dietLossKg * day) / dietDays) });
  }
  if (waterCutKg > 0) {
    curve.push({ date: msToIso(dietPhaseEndMs), weightKg: dietTargetKg, label: 'Beginn Wasser-Cut' });
  }
  curve.push({ date: msToIso(weighInMs), weightKg: target, label: 'Wiegen' });

  const hasWarning = messages.some((m) => m.level === 'warning');
  return {
    ...base,
    dates: { ...base.dates, dietPhaseEnd: msToIso(dietPhaseEndMs) },
    status: hasWarning ? 'warning' : 'ok',
    messages,
    recommendations,
    weight: { ...weightInfo, dietLossKg, waterCutKg, weeklyRateKg, waterCutVoluntary: voluntaryCut },
    targets: { trainingDay, restDay, dailyDeficitKcal, kcalFloor },
    curve,
  };
}
