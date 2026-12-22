// Sauna oder heißes Bad am letzten Tag vor dem Wiegen (Schritt 6.5, docs/plan-schritt6-5-anleitung.md).
// Der Code entscheidet, ob es überhaupt erlaubt ist, wie viel höchstens weg darf und wann Schluss ist. Keine KI.
// Werte: WL.heat. Die Wassergrenzen (dehydrationByRecovery) gelten unverändert.

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { smallCutOnly } from '@/lib/training/rules';
import { validKg } from '@/lib/weight/diary';
import { daysBetween, type WeightProgress } from '@/lib/weight/progress';
import type { FighterProfile } from '@/types/profile';

import type { FightWeekState } from './fight-week';

const H = WL.heat;

export type HeatMethod = 'sauna' | 'bad';

export type HeatBlock =
  | 'jugend'
  | 'anfaenger'
  | 'zu-wenig-zeit'
  /** Kampfwoche läuft nicht, Fragen offen, Cut gesperrt oder abgebrochen. */
  | 'kein-cut'
  | 'nicht-noetig'
  /** Schwitzen geplant, aber weniger als minLossKg. */
  | 'zu-wenig'
  | 'noch-nicht'
  | 'gewicht-heute';

export interface HeatPlan {
  targetKg: number;
  /** So viel ist durch Schwitzen geplant (kg) – mehr gibt die App nicht frei. Gleiche Zahl wie im Ernährungsplan. */
  maxLossKg: number;
  /** Sicherheitsgrenze (kg): Wassergrenze minus das, was schon durch weniger Trinken wegfällt. */
  limitKg: number;
  rounds: Record<HeatMethod, number>;
}

export type HeatState = { kind: 'gesperrt'; reason: HeatBlock } | { kind: 'ok'; plan: HeatPlan };

/** Darf diese Person heute in die Sauna oder ins heiße Bad? Im Zweifel nein. */
export function heatState(profile: FighterProfile, fight: FightWeekState, progress: WeightProgress | null, todayIso: string): HeatState {
  const no = (reason: HeatBlock): HeatState => ({ kind: 'gesperrt', reason });
  const hours = profile.weighInHoursBeforeFight ?? 24;
  if (profile.age < WL.minAgeForWeightLoss) return no('jugend');
  if (smallCutOnly(profile)) return no('anfaenger');
  if (hours < H.minRecoveryHours) return no('zu-wenig-zeit');
  const week = fight.kind === 'ok' ? fight.week.fightWeek : null;
  if (fight.kind !== 'ok' || !week) return no('kein-cut');
  const stages = fight.basis.weight.cutStages;
  if (!stages || stages.sweatPercent <= 0) return no('nicht-noetig');
  if (daysBetween(todayIso, week.weighIn) !== 1) return no('noch-nicht');
  if (progress?.latest?.iso !== todayIso) return no('gewicht-heute');
  const floorKg = (percent: number) => Math.floor((week.startKg * Math.max(0, percent)) / 10 + 1e-9) / 10;
  const limitKg = floorKg(fight.basis.limit.acute.dehydrationMaxPercent - stages.drinkLessPercent);
  const maxLossKg = Math.min(limitKg, floorKg(stages.sweatPercent));
  if (maxLossKg < H.minLossKg - 1e-9) return no('zu-wenig');
  const full = hours >= H.fullRecoveryHours;
  return {
    kind: 'ok',
    plan: {
      targetKg: week.targetKg,
      maxLossKg,
      limitKg,
      rounds: { sauna: full ? H.sauna.rounds : H.sauna.roundsShort, bad: full ? H.bad.rounds : H.bad.roundsShort },
    },
  };
}

/** Was am letzten Tag eingetragen wurde. */
export interface HeatSession {
  confirmed: boolean;
  method: HeatMethod | null;
  beforeKg: number | null;
  /** Gewicht nach jedem Durchgang. */
  rounds: number[];
}

export const emptySession = (): HeatSession => ({ confirmed: false, method: null, beforeKg: null, rounds: [] });

export function parseSession(raw: unknown): HeatSession {
  const r = raw as Partial<HeatSession> | null;
  if (!r || typeof r !== 'object') return emptySession();
  return {
    confirmed: r.confirmed === true,
    method: r.method === 'sauna' || r.method === 'bad' ? r.method : null,
    beforeKg: validKg(r.beforeKg) ? r.beforeKg : null,
    rounds: Array.isArray(r.rounds) && r.rounds.every(validKg) ? r.rounds : [],
  };
}

export type HeatDone =
  /** Zielgewicht erreicht. */
  | 'ziel'
  /** Alle Durchgänge oder die ganze erlaubte Menge verbraucht, Ziel nicht erreicht. */
  | 'grenze'
  /** Mehr weg als die Sicherheitsgrenze. */
  | 'zu-viel'
  /** Schon vor dem ersten Durchgang fehlt mehr, als die Sicherheitsgrenze zulässt. */
  | 'nicht-erreichbar';

export type HeatStep =
  | { kind: 'bestaetigen' }
  | { kind: 'methode' }
  | { kind: 'vorher' }
  | { kind: 'durchgang'; no: number; of: number; openKg: number; leftKg: number }
  | { kind: 'fertig'; reason: HeatDone; lostKg: number; openKg: number };

/** Nächster Schritt. Es gibt nie mehr Durchgänge als erlaubt, auch wenn noch Gewicht fehlt. */
export function heatStep(plan: HeatPlan, s: HeatSession): HeatStep {
  if (!s.confirmed) return { kind: 'bestaetigen' };
  if (!s.method) return { kind: 'methode' };
  if (s.beforeKg === null) return { kind: 'vorher' };
  const eps = 1e-6;
  const now = s.rounds.at(-1) ?? s.beforeKg;
  const lostKg = Math.max(0, s.beforeKg - now);
  const openKg = Math.max(0, now - plan.targetKg);
  const done = (reason: HeatDone): HeatStep => ({ kind: 'fertig', reason, lostKg, openKg });
  if (lostKg > plan.limitKg + eps) return done('zu-viel');
  if (openKg <= eps) return done('ziel');
  if (!s.rounds.length && openKg > plan.limitKg + eps) return done('nicht-erreichbar');
  const of = plan.rounds[s.method];
  if (s.rounds.length >= of || lostKg >= plan.maxLossKg - eps) return done('grenze');
  // Ein weiterer Durchgang wie der letzte würde die Sicherheitsgrenze überschreiten.
  if (s.rounds.length && lostKg + ((s.rounds.at(-2) ?? s.beforeKg) - now) > plan.limitKg + eps) return done('grenze');
  return { kind: 'durchgang', no: s.rounds.length + 1, of, openKg, leftKg: plan.maxLossKg - lostKg };
}

/** Passt die neue Zahl zum letzten Wiegen? Sonst erst nachfragen (Tippfehler). */
export const stepLooksWrong = (lastKg: number, kg: number) => kg > lastKg + H.maxGainKg || kg < lastKg * (1 - H.implausibleStepPercent / 100);
