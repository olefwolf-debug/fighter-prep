// Übungsbibliothek (Teil A) – alle Übungen an einem Ort.
// Bewusst NICHT aufgenommen (Begründung in docs/sources.md, Abschnitt 10):
// Sit-ups/Crunches und Russian Twist mit Last, Kniebeugen auf instabilem Untergrund, Nackenbrücke auf dem Kopf,
// schwere Strongman-Steine, Schattenboxen mit Hanteln, Schlitten (keine passende Ausrüstung in der App).

import { ATHLETIK } from './athletik';
import { AUSDAUER, BEWEGLICHKEIT, KAMPF } from './kampf-ausdauer';
import { KRAFT } from './kraft';
import type { Exercise } from './types';

export * from './types';

export const EXERCISES: readonly Exercise[] = [...KRAFT, ...ATHLETIK, ...KAMPF, ...AUSDAUER, ...BEWEGLICHKEIT];

const BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));

/** Übung nach ID – undefined, wenn unbekannt. */
export const exerciseById = (id: string): Exercise | undefined => BY_ID.get(id);
