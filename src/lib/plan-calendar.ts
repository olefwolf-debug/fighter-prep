// Reine Datenlogik für die Kalenderansicht des Trainingsplans (keine Oberfläche).
// Aus Phasen, Wochenvorlage und regulärem Training wird für jeden Tag berechnet,
// welche Phase gilt, welche Einheiten anstehen und ob Wiege- oder Kampftag ist.

import type { PhaseKey } from '@/config/training-config';
import { monthGrid, toIso } from '@/lib/calendar';
import { weekdayOf, type FightDays, type TrainingPhase } from '@/lib/training/phases';
import type { DisplayPlan, DisplaySession } from '@/lib/training/plan-schema';
import type { TrainingSession } from '@/types/profile';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Zoomstufen von weit weg nach nah: ganzer Plan → Monat → Woche → Tag. */
export type CalendarLevel = 'gesamt' | 'monat' | 'woche' | 'tag';
export const CALENDAR_LEVELS: CalendarLevel[] = ['gesamt', 'monat', 'woche', 'tag'];

export interface CalendarDay {
  iso: string;
  phaseKey: PhaseKey | null;
  phaseName: string | null;
  /** Reguläres Training an diesem Tag, nach Uhrzeit sortiert. */
  regular: TrainingSession[];
  /** Zusatzeinheiten aus dem Plan. */
  extra: DisplaySession[];
  isFight: boolean;
  isWeighIn: boolean;
}

function isoToMs(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}
const msToIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export const addDays = (iso: string, days: number): string => msToIso(isoToMs(iso) + days * DAY_MS);

/** Montag der Woche, in der das Datum liegt. */
export function mondayOf(iso: string): string {
  const dow = (new Date(isoToMs(iso)).getUTCDay() + 6) % 7; // Mo = 0
  return addDays(iso, -dow);
}

/** Die 7 Tage (Mo–So) der Woche eines Datums. */
export const weekOf = (iso: string): string[] => {
  const mo = mondayOf(iso);
  return Array.from({ length: 7 }, (_, i) => addDays(mo, i));
};

/** Gesamter Zeitraum der Vorbereitung (erster bis letzter Phasentag). */
export function planRange(phases: TrainingPhase[]): { startIso: string; endIso: string } | null {
  if (phases.length === 0) return null;
  return { startIso: phases[0].startIso, endIso: phases[phases.length - 1].endIso };
}

export function phaseOn(phases: TrainingPhase[], iso: string): TrainingPhase | null {
  return phases.find((p) => iso >= p.startIso && iso <= p.endIso) ?? null;
}

/** Alles, was an einem Tag ansteht. Außerhalb der Phasen gibt es keine Einheiten. */
export function calendarDay(
  iso: string,
  phases: TrainingPhase[],
  plan: DisplayPlan,
  regular: TrainingSession[],
  fight?: FightDays,
): CalendarDay {
  const phase = phaseOn(phases, iso);
  const day = weekdayOf(iso);
  const isFight = fight?.fightIso === iso;
  const isWeighIn = !!fight && fight.weighInIso === iso && fight.weighInIso !== fight.fightIso;
  if (!phase) return { iso, phaseKey: null, phaseName: null, regular: [], extra: [], isFight, isWeighIn };
  const phasePlan = plan.phases.find((p) => p.phase === phase.key);
  return {
    iso,
    phaseKey: phase.key,
    phaseName: phase.name,
    regular: regular.filter((s) => s.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime)),
    extra: phasePlan ? phasePlan.sessions.filter((s) => s.day === day) : [],
    isFight,
    isWeighIn,
  };
}

/** Ein zusammenhängender Abschnitt innerhalb einer Kalenderzeile, der zu einer Phase gehört. */
export interface PhaseSegment {
  phaseKey: PhaseKey;
  /** Erste Spalte (0 = Montag). */
  startCol: number;
  /** Anzahl Spalten. */
  length: number;
  /** Beginnt die Phase hier (sonst läuft sie aus der vorigen Zeile weiter)? */
  opensLeft: boolean;
  /** Endet die Phase hier (sonst läuft sie in die nächste Zeile weiter)? */
  closesRight: boolean;
}

/**
 * Phasen-Abschnitte einer Zeile (7 Tage, Mo–So; null = leeres Feld).
 * Damit wird der Zeitraum einer Phase nur umrandet, nicht jeder Tag gefüllt.
 */
export function phaseSegments(rowIsos: (string | null)[], phases: TrainingPhase[]): PhaseSegment[] {
  const segs: PhaseSegment[] = [];
  rowIsos.forEach((iso, col) => {
    const phase = iso ? phaseOn(phases, iso) : null;
    const last = segs[segs.length - 1];
    if (!phase) return;
    if (last && last.phaseKey === phase.key && last.startCol + last.length === col) {
      last.length += 1;
    } else {
      segs.push({ phaseKey: phase.key, startCol: col, length: 1, opensLeft: iso === phase.startIso, closesRight: false });
    }
    segs[segs.length - 1].closesRight = iso === phase.endIso;
  });
  return segs;
}

/** Monatsraster mit ISO-Daten statt Tageszahlen (null = Feld ohne Tag). */
export function monthIsoGrid(year: number, month0: number): (string | null)[][] {
  return monthGrid(year, month0).map((row) => row.map((d) => (d === null ? null : toIso(year, month0, d))));
}

/** Alle Monate, die die Vorbereitung berührt, als { year, month0 }. */
export function monthsInRange(startIso: string, endIso: string): { year: number; month0: number }[] {
  const [sy, sm] = startIso.split('-').map(Number);
  const [ey, em] = endIso.split('-').map(Number);
  const out: { year: number; month0: number }[] = [];
  for (let t = sy * 12 + sm - 1; t <= ey * 12 + em - 1; t++) out.push({ year: Math.floor(t / 12), month0: t % 12 });
  return out;
}

export interface OverviewMonth {
  year: number;
  month0: number;
  /** Raster Mo–So mit ISO-Daten (null = Feld ohne Tag) – immer der GANZE Monat. */
  grid: (string | null)[][];
  /** Liegt der Monat nur teilweise im Plan? (Tage außerhalb werden blass gezeigt.) */
  partial: boolean;
  /** Anzahl Tage dieses Monats, die im Plan liegen. */
  daysInPlan: number;
}

/** Gesamtansicht: alle Monate der Vorbereitung als ganze Monate, auch die nur angeschnittenen am Anfang und Ende. */
export function overviewMonths(startIso: string, endIso: string): OverviewMonth[] {
  return monthsInRange(startIso, endIso).map(({ year, month0 }) => {
    const grid = monthIsoGrid(year, month0);
    const days = grid.flat().filter((d): d is string => d !== null);
    const daysInPlan = days.filter((d) => d >= startIso && d <= endIso).length;
    return { year, month0, grid, partial: daysInPlan < days.length, daysInPlan };
  });
}

/** Datum in den Zeitraum zwingen (Navigation bleibt innerhalb der Vorbereitung). */
export function clampIso(iso: string, startIso: string, endIso: string): string {
  return iso < startIso ? startIso : iso > endIso ? endIso : iso;
}

/** Eine Zoomstufe näher (Monat → Woche → Tag) bzw. weiter weg. Am Rand bleibt die Stufe. */
export function zoomLevel(level: CalendarLevel, direction: 'rein' | 'raus'): CalendarLevel {
  const i = CALENDAR_LEVELS.indexOf(level) + (direction === 'rein' ? 1 : -1);
  return CALENDAR_LEVELS[Math.max(0, Math.min(CALENDAR_LEVELS.length - 1, i))];
}

/** Schritt vor/zurück je nach Zoomstufe: ein Monat, eine Woche oder ein Tag. */
export function stepIso(iso: string, level: CalendarLevel, delta: 1 | -1): string {
  if (level === 'gesamt') return iso; // Gesamtansicht zeigt schon alles – kein Blättern
  if (level === 'tag') return addDays(iso, delta);
  if (level === 'woche') return addDays(iso, 7 * delta);
  const [y, m] = iso.split('-').map(Number);
  const total = y * 12 + (m - 1) + delta;
  return toIso(Math.floor(total / 12), ((total % 12) + 12) % 12, 1);
}

/** Startdatum für den Kalender: heute, falls in der Vorbereitung, sonst deren erster Tag. */
export function initialIso(todayIso: string, startIso: string, endIso: string): string {
  return clampIso(todayIso, startIso, endIso);
}

/** Uhrzeit "HH:MM" → Minuten seit Mitternacht. */
export const minutesOf = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Sichtbarer Stundenbereich der Tagesansicht: eine Stunde vor der ersten bis eine Stunde nach der letzten Einheit (mind. 3 Stunden). */
export function dayHourRange(regular: TrainingSession[]): { fromHour: number; toHour: number } {
  if (regular.length === 0) return { fromHour: 8, toHour: 20 };
  const starts = regular.map((s) => minutesOf(s.startTime));
  const ends = regular.map((s) => minutesOf(s.startTime) + s.durationMin);
  let from = Math.max(0, Math.floor(Math.min(...starts) / 60) - 1);
  let to = Math.min(24, Math.ceil(Math.max(...ends) / 60) + 1);
  while (to - from < 3) {
    if (to < 24) to += 1;
    else from -= 1;
  }
  return { fromHour: from, toHour: to };
}

/** Welche Seiten eines Tages am Rand seiner Phase liegen – daraus entsteht EIN Rahmen um die ganze Phase. */
export interface PhaseFrame {
  phaseKey: PhaseKey;
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
  /** Innenecken: Beide Nachbarn gehören zur Phase, das Feld schräg dazwischen nicht. */
  topLeft: boolean;
  topRight: boolean;
  bottomLeft: boolean;
  bottomRight: boolean;
}

/** Rahmen je Feld eines Rasters (null = Tag ohne Phase oder leeres Feld). Am Rand des Rasters schließt der Rahmen. */
export function phaseFrames(grid: (string | null)[][], phases: TrainingPhase[]): (PhaseFrame | null)[][] {
  const starts = grid.map((row) => row.map((iso) => (iso ? (phaseOn(phases, iso)?.startIso ?? null) : null)));
  return grid.map((row, r) =>
    row.map((iso, c) => {
      const phase = iso ? phaseOn(phases, iso) : null;
      if (!phase) return null;
      const same = (dr: number, dc: number) => starts[r + dr]?.[c + dc] === phase.startIso;
      const [up, down, before, after] = [same(-1, 0), same(1, 0), same(0, -1), same(0, 1)];
      return {
        phaseKey: phase.key,
        top: !up,
        right: !after,
        bottom: !down,
        left: !before,
        topLeft: up && before && !same(-1, -1),
        topRight: up && after && !same(-1, 1),
        bottomLeft: down && before && !same(1, -1),
        bottomRight: down && after && !same(1, 1),
      };
    }),
  );
}
