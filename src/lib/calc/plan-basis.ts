// Herzstück "Code rechnet": prüft, ob das Ziel sicher erreichbar ist, und berechnet
// Gewichtskurve, Kalorien- und Makroziele. Die KI bekommt das Ergebnis als feste Vorgabe.
// Das Limit für den maximal sicheren Gewichtsverlust kommt aus weight-limit.ts.

import { NUTRITION, SAFETY } from '@/config/safety-config';
import { weighInDaysBefore } from '@/lib/calc/fight-dates';
import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { calcBmr, calcEnergy, type EnergyResult } from '@/lib/calc/energy';
import { cutStages, type CutStages } from '@/lib/calc/cut-stages';
import { calcMacros, type DayTargets } from '@/lib/calc/macros';
import {
  calcWeightLossLimit,
  classifyLoss,
  firstDay,
  planChronic,
  type LimitInput,
  type TargetLevel,
  type WeekRow,
  type WeightLossLimit,
} from '@/lib/calc/weight-limit';
import { formatGermanDate } from '@/lib/profile-validation';
import { hasFight } from '@/lib/training/phases';
import { recommendedDietOnly, smallCutOnly } from '@/lib/training/rules';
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
  /** Wo liegt das Ziel im Vergleich zum Limit? */
  level: TargetLevel;
  messages: PlanMessage[];
  recommendations: string[];
  mode: 'loss' | 'maintain';
  /** Kein Kampfdatum: Erhaltung bzw. nur empfohlenes Tempo, kein akuter Cut. */
  noFight: boolean;
  /** Ohne Kampfdatum sind weighIn/fightWeekStart = Tag, an dem das Ziel erreicht ist (bzw. heute). */
  dates: { today: string; dietPhaseEnd: string; fightWeekStart: string; weighIn: string; fight: string | null };
  daysToWeighIn: number;
  energy: EnergyResult;
  /** Das vollständige Limit (empfohlen/maximal, chronisch/akut). */
  limit: WeightLossLimit;
  weight: {
    currentKg: number;
    targetKg: number;
    totalLossKg: number;
    /** Geplant über die Ernährung (chronisch). */
    dietLossKg: number;
    /** Geplant als akuter Cut in der Kampfwoche. */
    cutKg: number;
    /** Akuter Cut in % vom Gewicht zu Beginn der Kampfwoche. */
    cutPercent: number;
    /** Davon voraussichtlich über Wasser (Dehydrierung), in %. */
    dehydrationPercent: number;
    /** Bausteine des Cuts, mildeste zuerst (null = kein Cut). */
    cutStages: CutStages | null;
    /** Abnahme in der ersten Diätwoche (kg). */
    weeklyRateKg: number;
    dietWeeks: number;
    /** true = Cut wäre nicht nötig, wurde aber bewusst gewählt. */
    cutVoluntary: boolean;
    /** Limit passend zum Wunsch (mit/ohne akuten Cut). */
    limitRecommendedKg: number;
    limitMaxKg: number;
  };
  /** null, wenn der Plan abgelehnt wurde. */
  targets: {
    trainingDay: DayTargets;
    restDay: DayTargets;
    dailyDeficitKcal: number;
    kcalFloor: number;
  } | null;
  /** Wochenplan der Diät (für spätere Schritte und die KI-Prüfung). */
  dietWeeksPlan: WeekRow[];
  curve: WeightPoint[];
  /** Werte im Bereich "maximal" → Hinweis anzeigen. */
  showMaxDisclaimer: boolean;
  /** Kalorien und Gewicht kommen aus dem Gewichts-Tagebuch (src/lib/weight/progress.ts). */
  fromDiary?: boolean;
}

// ---------- kleine Helfer ----------

const round1 = (n: number) => Math.round(n * 10) / 10;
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

/** Eingaben für das Limit aus dem Profil. */
export function limitInputFor(profile: FighterProfile, daysToWeighIn: number): LimitInput {
  return {
    sex: profile.sex,
    age: profile.age,
    heightCm: profile.heightCm,
    weightKg: profile.currentWeightKg,
    bodyFatPercent: profile.bodyFatPercent ?? null,
    daysToWeighIn,
    // Ohne Kampfdatum gibt es keinen akuten Cut; der Wert wird dann nicht verwendet.
    recoveryHours: profile.weighInHoursBeforeFight ?? 24,
    trainingSessions: profile.trainingSessions,
  };
}

/** Welche Grenzen für diesen Nutzer gelten. */
interface LossRules {
  cutAllowed: boolean;
  /** Diät nur im empfohlenen Tempo. */
  slowDiet: boolean;
  /** Cut nur ohne Wasserverlust. */
  smallCut: boolean;
}

function maxLoss(limit: WeightLossLimit, r: LossRules) {
  const dietKg = r.slowDiet ? limit.chronic.recommendedKg : limit.chronic.maxKg;
  const cutKg = !r.cutAllowed ? 0 : r.smallCut ? limit.acute.recommendedKg : limit.acute.maxKg;
  return { dietKg, cutKg, totalKg: dietKg + cutKg };
}

/** Wie viele Tage bis zum Wiegen wären mit den Regeln dieses Nutzers nötig? null = auch in 2 Jahren nicht. */
function daysNeededFor(input: LimitInput, lossKg: number, rules: LossRules): number | null {
  return firstDay(input.daysToWeighIn, (d) => {
    const l = calcWeightLossLimit({ ...input, daysToWeighIn: d });
    return l.errors.length === 0 && maxLoss(l, rules).totalKg >= lossKg - 1e-9;
  });
}

// ---------- Hauptfunktion ----------

export function calcPlanBasis(profile: FighterProfile, today: Date = new Date()): PlanBasis {
  if (!hasFight(profile)) return calcPlanBasisNoFight(profile, today);
  const messages: PlanMessage[] = [];
  const recommendations: string[] = [];

  const current = profile.currentWeightKg;
  const target = profile.targetWeightKg ?? current;
  const beginner = (profile.experience ?? 'fortgeschritten') === 'anfaenger';

  // Termine
  const todayIso = localIso(today);
  const todayMs = isoToMs(todayIso);
  const fightMs = isoToMs(profile.fightDate);
  const weighInDaysBeforeFight = weighInDaysBefore(profile);
  const weighInMs = fightMs - weighInDaysBeforeFight * DAY_MS;
  const daysToWeighIn = Math.round((weighInMs - todayMs) / DAY_MS);
  const fightWeekStartMs = weighInMs - WL.fightWeekDays * DAY_MS;

  const energy = calcEnergy(current, profile.heightCm, profile.age, profile.sex, profile.trainingSessions);
  const input = limitInputFor(profile, Math.max(0, daysToWeighIn));
  const limit = calcWeightLossLimit(input);
  const ffm = limit.floorFatFreeMassKg;
  // Untergrenze der Zufuhr: Grundumsatz (Mifflin oder Cunningham) und Energieverfügbarkeit ≥ 30 kcal/kg FFM.
  const kcalFloor = Math.round(
    Math.max(energy.bmr, calcBmr(current, profile.heightCm, profile.age, profile.sex), 500 + 22 * ffm, WL.minEnergyAvailabilityKcalPerKgFfm * ffm),
  );

  const totalLossKg = round1(Math.max(0, current - target));
  const mode: PlanBasis['mode'] = totalLossKg >= 0.3 ? 'loss' : 'maintain';
  // Anfänger: akuter Cut nur mit bestätigter qualifizierter Betreuung.
  const cutAllowed = profile.weightCutWanted && !limit.minor && (!beginner || profile.cutSupervised === true);
  // Anfänger: langsame Diät und kleiner Cut. Wiedereinstieg: langsame Diät, Cut regulär (feste Regeln im Code).
  const rules: LossRules = { cutAllowed, slowDiet: recommendedDietOnly(profile), smallCut: smallCutOnly(profile) };
  const maxKg = maxLoss(limit, rules);
  const limitRecommendedKg = limit.chronic.recommendedKg + (cutAllowed ? limit.acute.recommendedKg : 0);
  const limitMaxKg = maxKg.totalKg;

  const base = {
    mode,
    noFight: false,
    daysToWeighIn,
    energy,
    limit,
    dates: {
      today: todayIso,
      dietPhaseEnd: msToIso(weighInMs),
      fightWeekStart: msToIso(fightWeekStartMs),
      weighIn: msToIso(weighInMs),
      fight: profile.fightDate,
    },
  };
  const weightInfo: PlanBasis['weight'] = {
    currentKg: current,
    targetKg: target,
    totalLossKg,
    dietLossKg: 0,
    cutKg: 0,
    cutPercent: 0,
    dehydrationPercent: 0,
    cutStages: null,
    weeklyRateKg: 0,
    dietWeeks: 0,
    cutVoluntary: false,
    limitRecommendedKg,
    limitMaxKg,
  };

  const reject = (level: TargetLevel = 'over'): PlanBasis => ({
    ...base,
    status: 'rejected',
    level,
    messages,
    recommendations,
    weight: weightInfo,
    targets: null,
    dietWeeksPlan: [],
    curve: [],
    showMaxDisclaimer: false,
  });

  // 1) Zeitpunkt und Eingaben
  if (daysToWeighIn < 1) {
    messages.push({ level: 'error', text: 'Das Wiegen ist heute oder schon vorbei – dafür kann kein Plan erstellt werden.' });
    return reject();
  }
  if (limit.errors.length > 0) {
    for (const e of limit.errors) messages.push({ level: 'error', text: e });
    return reject();
  }

  if (limit.child) {
    messages.push({
      level: 'info',
      text: 'Unter 14 Jahren gibt es grundsätzlich keinen Gewichtsverlust für den Wettkampf. Bitte Eltern und Trainer: Gewichtsklasse nach dem jetzigen Gewicht wählen.',
    });
  }

  // 2) Gewicht halten (bereits am oder unter dem Ziel)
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
    const trainingDay = calcMacros(Math.max(kcalFloor, energy.trainingDayTdee), current, false);
    const restDay = calcMacros(Math.max(kcalFloor, energy.restDayTdee), current, false);
    return {
      ...base,
      status: messages.some((m) => m.level === 'warning') ? 'warning' : 'ok',
      level: 'none',
      messages,
      recommendations,
      weight: weightInfo,
      targets: { trainingDay, restDay, dailyDeficitKcal: 0, kcalFloor },
      dietWeeksPlan: [],
      curve: [
        { date: todayIso, weightKg: current, label: 'Heute' },
        { date: msToIso(weighInMs), weightKg: current, label: 'Wiegen' },
      ],
      showMaxDisclaimer: false,
    };
  }

  // 3) Abnehmen erst ab 18 (Entscheidung Ole, 20.12.2026). Trainingsplan geht trotzdem.
  if (limit.minor) {
    messages.push({
      level: 'error',
      text: 'Abnehm- und Weightcut-Pläne gibt es in der App erst ab 18 Jahren. Einen Trainingsplan kannst du trotzdem erstellen.',
    });
    if (profile.weightCutWanted) {
      messages.push({ level: 'info', text: 'Unter 18 planen wir grundsätzlich keinen Wasser-Cut.' });
    }
    recommendations.push(`Wähle eine Gewichtsklasse, in der du mit deinem jetzigen Gewicht (${fmt(current)} kg) antreten kannst.`);
    return reject();
  }

  // 4) Zielgewicht gesund? (BMI-Grenze bleibt zusätzlich – Entscheidung Ole, 20.12.2026)
  const heightM = profile.heightCm / 100;
  const targetBmi = target / (heightM * heightM);
  if (targetBmi < SAFETY.minTargetBmi) {
    const minWeight = Math.ceil(SAFETY.minTargetBmi * heightM * heightM * 10 - 1e-9) / 10;
    messages.push({
      level: 'error',
      text: `Dein Zielgewicht ergibt einen BMI von ${fmt(round1(targetBmi))} – das ist unter dem Mindestwert von ${fmt(SAFETY.minTargetBmi)}.`,
    });
    recommendations.push(`Wähle eine Gewichtsklasse mit einem Limit von mindestens ${fmt(minWeight)} kg.`);
    return reject();
  }

  for (const w of limit.warnings) messages.push({ level: 'info', text: w });
  if (beginner && profile.weightCutWanted && !cutAllowed) {
    messages.push({
      level: 'info',
      text: 'Als Anfänger plant die App keinen akuten Cut – außer du bestätigst, dass du ihn mit qualifizierter Betreuung machst (Abschnitt „Weightcut“).',
    });
  }
  if (beginner && cutAllowed && limit.acute.maxPercent > 0) {
    messages.push({
      level: 'info',
      text: `Als Anfänger bekommst du einen kleineren Weightcut: höchstens ${fmt(limit.acute.recommendedPercent)} % statt ${fmt(limit.acute.maxPercent)} % deines Gewichts. Der Grund: Du weißt noch nicht, wie dein Körper darauf reagiert, und erkennst Warnzeichen schwerer. Deshalb planen wir bei dir nichts, wofür du weniger trinken oder schwitzen musst – das ist der gefährlichste Teil.`,
    });
  } else if (cutAllowed && rules.smallCut) {
    messages.push({
      level: 'info',
      text: `Nach deiner Verletzung oder Krankheit fehlt noch die ärztliche Freigabe. Deshalb planen wir höchstens ${fmt(limit.acute.recommendedPercent)} % Weightcut, ohne weniger zu trinken oder zu schwitzen.`,
    });
  }

  // 5) Vergleich mit dem Limit
  const rawLevel = classifyLoss(limit, totalLossKg, cutAllowed);
  const level: TargetLevel = rawLevel !== 'none' && totalLossKg > limitMaxKg + 1e-9 ? 'over' : rawLevel;
  if (level === 'over') {
    if (rawLevel === 'maximal') {
      messages.push({
        level: 'info',
        text: beginner
          ? 'Als Anfänger plant die App nur bis zur empfohlenen Grenze – nicht bis zur maximalen.'
          : 'Im Wiedereinstieg plant die App die Diät nur im empfohlenen Tempo, damit du dich gut wieder aufbauen kannst.',
      });
    }
    messages.push({
      level: 'error',
      text: `${fmt(totalLossKg)} kg bis zum Wiegen am ${formatGermanDate(msToIso(weighInMs))} sind nicht sicher erreichbar. Möglich sind höchstens ${fmt(round1(limitMaxKg))} kg (${fmt(round1((limitMaxKg / current) * 100))} % deines Gewichts).`,
    });
    const days = daysNeededFor(input, totalLossKg, rules);
    if (days !== null) {
      const weeks = Math.ceil(days / 7);
      const earliestFight = msToIso(todayMs + (days + weighInDaysBeforeFight) * DAY_MS);
      recommendations.push(
        `Plane mehr Vorlauf ein: Für ${fmt(totalLossKg)} kg bräuchtest du etwa ${weeks} Wochen bis zum Wiegen – also einen Kampf frühestens um den ${formatGermanDate(earliestFight)}.`,
      );
    }
    recommendations.push(
      `Wechsle die Gewichtsklasse: Sicher erreichbar sind bis zum Wiegen etwa ${fmt(Math.ceil((current - limitMaxKg) * 10) / 10)} kg.`,
    );
    if (!profile.weightCutWanted && !rules.smallCut && totalLossKg <= maxLoss(limit, { ...rules, cutAllowed: true }).totalKg + 1e-9) {
      recommendations.push(
        `Mit einem akuten Cut in der Kampfwoche (max. ${fmt(round1(limit.acute.maxKg))} kg) wäre dein Ziel erreichbar. Wähle dafür bei „Weightcut“ „Ja“ – nur mit Betreuung.`,
      );
    }
    return reject('over');
  }

  // 6) Aufteilung Ernährung / akuter Cut – so wenig Cut wie nötig, erst "empfohlen", dann "maximal".
  let cutKg = 0;
  let cutVoluntary = false;
  if (cutAllowed) {
    if (level === 'recommended') {
      const needed = Math.max(0, totalLossKg - limit.chronic.recommendedKg);
      if (needed > 0) {
        cutKg = Math.min(needed, limit.acute.recommendedKg);
      } else {
        // Freiwilliger Cut: Ziel wäre allein über die Ernährung erreichbar. Dann nur die
        // milden Stufen 1–2 – den Rest macht die Ernährung.
        const p = limit.acute.voluntaryPercent / 100;
        cutKg = Math.min(totalLossKg, (p * (current - totalLossKg)) / (1 - p));
        cutVoluntary = cutKg > 0;
      }
    } else {
      cutKg = Math.min(maxKg.cutKg, Math.max(limit.acute.recommendedKg, totalLossKg - maxKg.dietKg));
    }
  }
  cutKg = Math.min(cutKg, totalLossKg);
  let dietLossKg = totalLossKg - cutKg;
  if (dietLossKg > maxKg.dietKg) {
    // Sicherheitsnetz (sollte nicht vorkommen): Diät nie über ihr Limit.
    dietLossKg = maxKg.dietKg;
    cutKg = totalLossKg - dietLossKg;
  }

  const dietWeeksPlan = planChronic(input, dietLossKg);
  const dietWeeks = dietWeeksPlan.filter((w) => w.lossKg > 1e-6).length;
  const firstWeek = dietWeeksPlan[0];
  const dailyDeficitKcal = firstWeek ? Math.round(firstWeek.deficitKcal) : 0;
  const weeklyRateKg = firstWeek ? Math.round(firstWeek.lossKg * 100) / 100 : 0;
  const fightWeekStartKg = current - dietLossKg;
  const cutPercent = fightWeekStartKg > 0 ? (cutKg / fightWeekStartKg) * 100 : 0;
  const stages = cutKg > 0 ? cutStages(cutPercent, input.recoveryHours, input.daysToWeighIn) : null;
  const dehydrationPercent = stages?.waterPercent ?? 0;

  const trainingDay = calcMacros(Math.max(kcalFloor, energy.trainingDayTdee - dailyDeficitKcal), current, dailyDeficitKcal > 0);
  const restDay = calcMacros(Math.max(kcalFloor, energy.restDayTdee - dailyDeficitKcal), current, dailyDeficitKcal > 0);

  // 7) Hinweise
  const dietAboveRecommended = dietLossKg > limit.chronic.recommendedKg + 1e-9;
  if (level === 'maximal') {
    messages.push({
      level: 'warning',
      text: `Dein Ziel liegt über dem empfohlenen Bereich (bis ${fmt(round1(limitRecommendedKg))} kg), aber noch innerhalb der Grenze nach Studienlage (bis ${fmt(round1(limitMaxKg))} kg). Das geht nur mit qualifizierter Betreuung.`,
    });
    if (dietAboveRecommended) {
      messages.push({
        level: 'warning',
        text: `Die Diät ist schneller als empfohlen (${fmt2(weeklyRateKg)} kg in der ersten Woche, empfohlen sind etwa ${fmt2(round1((WL.recommendedWeeklyPercent / 100) * current * 100) / 100)} kg). Mehr Vorlauf oder eine höhere Gewichtsklasse wären schonender.`,
      });
    }
  }
  if (trainingDay.carbsG / current < NUTRITION.carbsWarnPerKgTrainingDay && energy.trainingDaysPerWeek > 0) {
    messages.push({
      level: 'warning',
      text: 'An Trainingstagen bleiben wenig Kohlenhydrate übrig – deine Leistung im Training kann leiden.',
    });
  }
  if (stages) {
    const parts = [
      stages.gutPercent > 0 ? `Darminhalt ca. ${fmt(round1(stages.gutPercent))} %` : '',
      stages.carbsPercent > 0 ? `Kohlenhydratspeicher ca. ${fmt(round1(stages.carbsPercent))} %` : '',
      stages.waterPercent > 0 ? `Wasser ca. ${fmt(round1(stages.waterPercent))} %` : '',
    ].filter(Boolean);
    const cutText = `${fmt(round1(cutKg))} kg (${fmt(round1(cutPercent))} %) über einen akuten Cut in der Kampfwoche: ${parts.join(', ')}.`;
    if (cutVoluntary) {
      messages.push({
        level: 'info',
        text: 'Gut zu wissen: Dein Zielgewicht wäre auch ohne Weightcut über die Ernährung erreichbar. Du kannst trotzdem einen Weightcut machen – z. B. um nach dem Wiegen durch Auffüllen mit mehr Gewicht in den Kampf zu gehen.',
      });
      messages.push({
        level: 'info',
        text: `Geplant: ${cutText}${dietLossKg > 0 ? ` ${fmt(round1(dietLossKg))} kg über die Ernährung – die Diät fällt dadurch sanfter aus.` : ' Über die Ernährung musst du nichts abnehmen.'} Möchtest du lieber ohne Cut ins Wiegen gehen, wähle bei „Weightcut“ „Nein“.`,
      });
    } else {
      messages.push({ level: 'info', text: `${fmt(round1(dietLossKg))} kg nimmst du über die Ernährung ab, ${cutText}` });
    }
    if (stages.waterPercent > 0) {
      messages.push({
        level: 'warning',
        text: `Ohne Wasserverlust sind bis zu ${fmt(limit.acute.recommendedPercent)} % möglich. Dein Cut liegt darüber: Du müsstest vor dem Wiegen weniger trinken${stages.sweatPercent > 0 ? ' und leicht schwitzen' : ''}. Das kann deiner Leistung und Gesundheit schaden. Mach das nie allein – eine zweite Person muss dabei sein.`,
      });
    }
    messages.push({
      level: 'info',
      text: `Nach dem Wiegen füllst du höchstens bis zu deinem Gewicht vom Beginn der Kampfwoche auf (etwa ${fmt(round1(fightWeekStartKg))} kg), nicht darüber.`,
    });
  } else {
    messages.push({ level: 'info', text: `Du erreichst dein Ziel allein über die Ernährung (ca. ${fmt2(weeklyRateKg)} kg in der ersten Woche).` });
    if (profile.weightCutWanted && limit.acute.maxPercent === 0) {
      messages.push({
        level: 'info',
        text: 'Bei so wenig Zeit bis zum Wiegen planen wir keinen akuten Cut.',
      });
    }
  }

  // 8) Gewichtskurve: heute, wöchentlich, Beginn Kampfwoche, Wiegen
  const curve: WeightPoint[] = [{ date: todayIso, weightKg: current, label: 'Heute' }];
  let w = current;
  dietWeeksPlan.forEach((row, i) => {
    w -= row.lossKg;
    if (i < dietWeeksPlan.length - 1) curve.push({ date: msToIso(todayMs + (i + 1) * 7 * DAY_MS), weightKg: round1(w) });
  });
  if (cutKg > 0 && fightWeekStartMs > todayMs) {
    curve.push({ date: msToIso(fightWeekStartMs), weightKg: round1(fightWeekStartKg), label: 'Beginn Kampfwoche' });
  }
  curve.push({ date: msToIso(weighInMs), weightKg: target, label: 'Wiegen' });

  const showMaxDisclaimer = level === 'maximal' || cutKg > 0;

  return {
    ...base,
    dates: { ...base.dates, dietPhaseEnd: msToIso(todayMs + dietWeeks * 7 * DAY_MS) },
    status: messages.some((m) => m.level === 'warning') ? 'warning' : 'ok',
    level,
    messages,
    recommendations,
    weight: {
      ...weightInfo,
      // Angezeigte Werte: Cut gerundet, Diät = Rest – so ergeben beide zusammen genau die Gesamtabnahme.
      dietLossKg: round1(totalLossKg - round1(cutKg)),
      cutKg: round1(cutKg),
      cutPercent,
      dehydrationPercent,
      cutStages: stages,
      weeklyRateKg,
      dietWeeks,
      cutVoluntary,
    },
    targets: { trainingDay, restDay, dailyDeficitKcal, kcalFloor },
    dietWeeksPlan,
    curve,
    showMaxDisclaimer,
  };
}

// ---------- Ohne Kampfdatum ----------

/** Bis so viele Wochen wird ohne Kampfdatum vorausgerechnet. */
const NO_FIGHT_HORIZON_WEEKS = 104;

/**
 * Ohne Kampfdatum: Energie = Bedarf (Erhaltung, kein Defizit, kein Überschuss).
 * Liegt ein Zielgewicht darunter: nur mit dem EMPFOHLENEN Tempo, ohne akuten Cut, mit Hinweis.
 */
export function calcPlanBasisNoFight(profile: FighterProfile, today: Date = new Date()): PlanBasis {
  const messages: PlanMessage[] = [];
  const recommendations: string[] = [];
  const current = profile.currentWeightKg;
  const target = profile.targetWeightKg;
  const todayIso = localIso(today);
  const todayMs = isoToMs(todayIso);

  const energy = calcEnergy(current, profile.heightCm, profile.age, profile.sex, profile.trainingSessions);
  // Horizont + Kampfwoche, damit die Diät-Simulation genug Wochen hat (akuter Teil wird nicht verwendet).
  const input = limitInputFor(profile, (NO_FIGHT_HORIZON_WEEKS + 1) * 7 + WL.fightWeekDays);
  const limit = calcWeightLossLimit(input);
  const ffm = limit.floorFatFreeMassKg;
  const kcalFloor = Math.round(
    Math.max(energy.bmr, calcBmr(current, profile.heightCm, profile.age, profile.sex), 500 + 22 * ffm, WL.minEnergyAvailabilityKcalPerKgFfm * ffm),
  );
  const totalLossKg = target === null ? 0 : round1(Math.max(0, current - target));

  const base = {
    noFight: true,
    daysToWeighIn: 0,
    energy,
    limit,
    recommendations,
    messages,
    showMaxDisclaimer: false,
  };
  const weightInfo: PlanBasis['weight'] = {
    currentKg: current,
    targetKg: target ?? current,
    totalLossKg,
    dietLossKg: 0,
    cutKg: 0,
    cutPercent: 0,
    dehydrationPercent: 0,
    cutStages: null,
    weeklyRateKg: 0,
    dietWeeks: 0,
    cutVoluntary: false,
    limitRecommendedKg: limit.chronic.recommendedKg,
    limitMaxKg: limit.chronic.recommendedKg,
  };
  const datesAt = (endIso: string) => ({ today: todayIso, dietPhaseEnd: endIso, fightWeekStart: endIso, weighIn: endIso, fight: null });

  if (limit.errors.length > 0) {
    for (const e of limit.errors) messages.push({ level: 'error', text: e });
    return { ...base, mode: 'maintain', status: 'rejected', level: 'over', dates: datesAt(todayIso), weight: weightInfo, targets: null, dietWeeksPlan: [], curve: [] };
  }

  const maintain = (extra?: PlanMessage): PlanBasis => {
    if (extra) messages.push(extra);
    if (energy.restDayTdee < kcalFloor) {
      messages.push({
        level: 'warning',
        text: `Dein berechneter Verbrauch an Ruhetagen (${energy.restDayTdee} kcal) liegt unter der Mindestzufuhr von ${kcalFloor} kcal. Wir planen deshalb mit der Mindestzufuhr – besprich das am besten mit einer Fachperson.`,
      });
    }
    return {
      ...base,
      mode: 'maintain',
      status: messages.some((m) => m.level === 'warning') ? 'warning' : 'ok',
      level: 'none',
      dates: datesAt(todayIso),
      weight: weightInfo,
      targets: {
        trainingDay: calcMacros(Math.max(kcalFloor, energy.trainingDayTdee), current, false),
        restDay: calcMacros(Math.max(kcalFloor, energy.restDayTdee), current, false),
        dailyDeficitKcal: 0,
        kcalFloor,
      },
      dietWeeksPlan: [],
      curve: [{ date: todayIso, weightKg: current, label: 'Heute' }],
    };
  };

  messages.push({
    level: 'info',
    text: 'Noch kein Kampfdatum: Wir planen einen allgemeinen Trainingsblock, keinen Weightcut und keine Kampfwoche. Sobald du ein Datum hast, trage es unter „Kampfdatum hat sich geändert“ ein.',
  });

  if (target === null || totalLossKg < 0.3) {
    const above = target !== null && target - current >= 0.3;
    return maintain({
      level: 'info',
      text: above
        ? 'Dein Zielgewicht liegt über deinem jetzigen Gewicht. Zunehmen plant die App nicht – wir planen auf Gewicht halten (Energie = Bedarf).'
        : 'Ernährung zum Gewicht halten: so viel Energie, wie du verbrauchst – kein Defizit, kein Überschuss.',
    });
  }

  if (limit.minor) {
    return maintain({
      level: 'info',
      text: 'Abnehmpläne gibt es in der App erst ab 18 Jahren. Wir planen auf Gewicht halten.',
    });
  }

  const heightM = profile.heightCm / 100;
  const targetBmi = (target as number) / (heightM * heightM);
  if (targetBmi < SAFETY.minTargetBmi) {
    messages.push({
      level: 'error',
      text: `Dein Zielgewicht ergibt einen BMI von ${fmt(round1(targetBmi))} – das ist unter dem Mindestwert von ${fmt(SAFETY.minTargetBmi)}.`,
    });
    return { ...base, mode: 'loss', status: 'rejected', level: 'over', dates: datesAt(todayIso), weight: weightInfo, targets: null, dietWeeksPlan: [], curve: [] };
  }

  // Nur empfohlenes Tempo (0,7 %/Woche, mit allen Untergrenzen), Woche für Woche bis zum Ziel.
  const rows: WeekRow[] = [];
  let sum = 0;
  for (const row of limit.chronic.recommendedWeeks) {
    if (sum >= totalLossKg - 1e-9) break;
    const take = Math.min(row.lossKg, totalLossKg - sum);
    if (take <= 1e-9) break;
    rows.push(take < row.lossKg ? { ...row, lossKg: take, endKg: row.startKg - take, limitedBy: 'plan' } : row);
    sum += take;
  }
  if (sum < totalLossKg - 0.05) {
    messages.push({
      level: 'error',
      text: `${fmt(totalLossKg)} kg sind auch langfristig nicht sicher erreichbar – dein Zielgewicht liegt unter deinem Mindestgewicht (${fmt(round1(limit.minWeightKg))} kg).`,
    });
    recommendations.push(`Wähle ein Zielgewicht von mindestens ${fmt(Math.ceil(Math.max(limit.minWeightKg, current - sum) * 10) / 10)} kg.`);
    return { ...base, mode: 'loss', status: 'rejected', level: 'over', dates: datesAt(todayIso), weight: weightInfo, targets: null, dietWeeksPlan: [], curve: [] };
  }

  const first = rows[0];
  const dailyDeficitKcal = Math.round(first.deficitKcal);
  const weeklyRateKg = Math.round(first.lossKg * 100) / 100;
  const endIso = msToIso(todayMs + rows.length * 7 * DAY_MS);
  messages.push({
    level: 'info',
    text: `Ohne Kampfdatum nur mit dem empfohlenen Tempo und ohne akuten Cut: ca. ${fmt2(weeklyRateKg)} kg in der ersten Woche, Ziel etwa am ${formatGermanDate(endIso)} (${rows.length} ${rows.length === 1 ? 'Woche' : 'Wochen'}).`,
  });
  const trainingDay = calcMacros(Math.max(kcalFloor, energy.trainingDayTdee - dailyDeficitKcal), current, true);
  const restDay = calcMacros(Math.max(kcalFloor, energy.restDayTdee - dailyDeficitKcal), current, true);
  if (trainingDay.carbsG / current < NUTRITION.carbsWarnPerKgTrainingDay && energy.trainingDaysPerWeek > 0) {
    messages.push({ level: 'warning', text: 'An Trainingstagen bleiben wenig Kohlenhydrate übrig – deine Leistung im Training kann leiden.' });
  }

  const curve: WeightPoint[] = [{ date: todayIso, weightKg: current, label: 'Heute' }];
  let w = current;
  rows.forEach((row, i) => {
    w -= row.lossKg;
    if (i < rows.length - 1) curve.push({ date: msToIso(todayMs + (i + 1) * 7 * DAY_MS), weightKg: round1(w) });
  });
  curve.push({ date: endIso, weightKg: target as number, label: 'Ziel' });

  return {
    ...base,
    mode: 'loss',
    status: messages.some((m) => m.level === 'warning') ? 'warning' : 'ok',
    level: 'recommended',
    dates: datesAt(endIso),
    weight: { ...weightInfo, dietLossKg: totalLossKg, weeklyRateKg, dietWeeks: rows.length },
    targets: { trainingDay, restDay, dailyDeficitKcal, kcalFloor },
    dietWeeksPlan: rows,
    curve,
  };
}
