// Datumslogik für den Kalender und die Prüfung des Kampfdatums – an einer Stelle,
// damit Kalender und Formularprüfung immer dieselben Grenzen verwenden.

import { msg } from '@/i18n';

const pad = (n: number) => String(n).padStart(2, '0');

export const MONTH_NAMES = [
  msg('Januar'),
  msg('Februar'),
  msg('März'),
  msg('April'),
  msg('Mai'),
  msg('Juni'),
  msg('Juli'),
  msg('August'),
  msg('September'),
  msg('Oktober'),
  msg('November'),
  msg('Dezember'),
];

export const WEEKDAY_SHORT = [msg('Mo'), msg('Di'), msg('Mi'), msg('Do'), msg('Fr'), msg('Sa'), msg('So')];

/** Maximal so viele Jahre im Voraus kann ein Kampf liegen. */
export const MAX_YEARS_AHEAD = 2;

export function toIso(year: number, month0: number, day: number): string {
  return `${year}-${pad(month0 + 1)}-${pad(day)}`;
}

/** Lokales Datum (ohne Uhrzeit) als "JJJJ-MM-TT". */
export function localIsoDate(date: Date): string {
  return toIso(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Frühestes Kampfdatum: morgen. Spätestes: heute + 2 Jahre. */
export function fightDateBounds(today: Date): { minIso: string; maxIso: string } {
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const max = new Date(today.getFullYear() + MAX_YEARS_AHEAD, today.getMonth(), today.getDate());
  return { minIso: localIsoDate(tomorrow), maxIso: localIsoDate(max) };
}

export function isWithin(iso: string, minIso: string, maxIso: string): boolean {
  return iso >= minIso && iso <= maxIso;
}

export function daysInMonth(year: number, month0: number): number {
  return new Date(year, month0 + 1, 0).getDate();
}

/**
 * Wochen eines Monats, Montag zuerst. Leere Felder vor dem 1. und nach dem
 * letzten Tag sind null.
 */
export function monthGrid(year: number, month0: number): (number | null)[][] {
  const firstWeekday = (new Date(year, month0, 1).getDay() + 6) % 7; // Mo = 0
  const cells: (number | null)[] = Array(firstWeekday).fill(null);
  for (let d = 1; d <= daysInMonth(year, month0); d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Monat verschieben: addMonths(2026, 11, 1) → { year: 2027, month0: 0 }. */
export function addMonths(year: number, month0: number, delta: number): { year: number; month0: number } {
  const total = year * 12 + month0 + delta;
  return { year: Math.floor(total / 12), month0: ((total % 12) + 12) % 12 };
}

/** "JJJJ-MM" eines ISO-Datums – zum Vergleichen von Monaten. */
export const monthKey = (year: number, month0: number) => `${year}-${pad(month0 + 1)}`;
