/**
 * Gewichts-Tagebuch (Schritt 6.1): Wann und wie stark der CODE die Kalorien anpasst – nie die KI.
 * Vorschlag aus docs/plan-schritt6-weightcut.md, Abschnitt 6 (OK von Ole, 21.12.2026).
 * Alle Werte sind APP_STANDARD (vorsichtig gewählt, keine Studienwerte). Die Untergrenzen für die
 * Zufuhr und die höchste Abnahme pro Woche stehen in weight-loss-config.ts und gelten immer zusätzlich.
 */
export const DIARY = {
  /** Erlaubte Gewichte beim Eintragen (wie im Formular). */
  minKg: 35,
  maxKg: 200,
  /** Weicht ein Eintrag stärker vom Schnitt ab (Anteil), fragt die App nach (Tippfehler?). */
  askAboveShare: 0.04,
  /** Mindestens so viele Einträge pro Woche, damit ein Wochenschnitt zählt. */
  minEntriesPerWeek: 3,
  /** Erst nach so vielen Tagen wird das Tempo beurteilt (Wasser schwankt). */
  reviewAfterDays: 14,
  /** Nach einer Anpassung nach oben mindestens so viele Tage warten. */
  waitAfterRaiseDays: 7,
  /** So viel über/unter der Kurve gilt noch als „im Plan“ (Anteil vom Gewicht). */
  toleranceShare: 0.005,
  /** Unterschied im Tempo (kg/Woche), der noch als Messrauschen gilt. */
  rateNoiseKg: 0.1,
  /** Weniger Essen: höchstens so viel pro Schritt und insgesamt (kcal/Tag). */
  maxLowerStepKcal: 150,
  maxLowerTotalKcal: 300,
  /** Mehr Essen: höchstens so viel pro Schritt und insgesamt (kcal/Tag). */
  maxRaiseStepKcal: 300,
  maxRaiseTotalKcal: 600,
  /** Älteste Einträge werden irgendwann verworfen. */
  maxEntries: 800,
} as const;
