// Grenzen für das ZUSATZtraining (das reguläre Training des Kämpfers bleibt unverändert).
// Diese Werte setzt der Code fest – die KI muss sich daran halten, sonst wird ihr Plan abgelehnt.
// WICHTIG: Vor echten Nutzern von einer Fachperson (Trainer:in / Sportwissenschaft) prüfen lassen.

/**
 * Phasen mit Kampfdatum: aufbau → spezifik → peak → taper.
 * Ohne Kampfdatum: belastung (3 Wochen) → entlastung (1 Woche), wiederholt sich.
 * Davor optional "einstieg" (Wiedereinstieg nach einer Pause).
 */
export type PhaseKey = 'einstieg' | 'aufbau' | 'spezifik' | 'peak' | 'taper' | 'belastung' | 'entlastung';
export const PHASE_KEYS = ['einstieg', 'aufbau', 'spezifik', 'peak', 'taper', 'belastung', 'entlastung'] as const;

export interface PhaseLimits {
  /** Höchstens so viele Zusatzeinheiten pro Woche. */
  maxExtraSessionsPerWeek: number;
  /** Höchste erlaubte Intensität (1–10) einer Zusatzeinheit. */
  maxIntensity: number;
  /** Höchste Dauer einer Zusatzeinheit in Minuten. */
  maxDurationMin: number;
}

export const TRAINING = {
  /** Phasen, rückwärts vom Kampf aus gezählt (in Wochen). */
  phaseWeeks: {
    taper: 1, // letzte Woche vor dem Kampf
    peak: 2, // die 2 Wochen davor
    spezifik: 4, // die 4 Wochen davor
    // alles davor: Aufbau
  },
  phaseLimits: {
    aufbau: { maxExtraSessionsPerWeek: 3, maxIntensity: 7, maxDurationMin: 60 },
    spezifik: { maxExtraSessionsPerWeek: 3, maxIntensity: 8, maxDurationMin: 60 },
    peak: { maxExtraSessionsPerWeek: 2, maxIntensity: 8, maxDurationMin: 45 },
    taper: { maxExtraSessionsPerWeek: 2, maxIntensity: 5, maxDurationMin: 30 },
    // Ohne Kampfdatum (allgemeiner 4-Wochen-Zyklus)
    belastung: { maxExtraSessionsPerWeek: 3, maxIntensity: 7, maxDurationMin: 60 },
    entlastung: { maxExtraSessionsPerWeek: 2, maxIntensity: 5, maxDurationMin: 40 },
    // Wiedereinstieg: Grundwerte, werden je nach Pausendauer weiter gesenkt (siehe COMEBACK)
    einstieg: { maxExtraSessionsPerWeek: 3, maxIntensity: 6, maxDurationMin: 45 },
  } satisfies Record<PhaseKey, PhaseLimits>,
  /** Ohne Kampfdatum: so viele Wochen Belastung, dann 1 Woche Entlastung. */
  cycleLoadWeeks: 3,
  /** Reguläre + Zusatzeinheiten zusammen pro Woche höchstens. */
  maxTotalSessionsPerWeek: 10,
  /** Höchstens so viele Einheiten (regulär + zusätzlich) an einem Tag. */
  maxSessionsPerDay: 2,
  /** Ab dieser Intensität gilt eine reguläre Einheit als "hart". */
  hardSessionIntensity: 8,
  /** Zusatzeinheit am Tag einer harten Einheit: höchstens diese Intensität (nur leichte Erholung). */
  maxIntensityOnHardDay: 4,
  /** Kürzeste sinnvolle Zusatzeinheit in Minuten. */
  minDurationMin: 10,
};

/**
 * Erfahrungsstand – App-Standardwerte (keine Studienzahlen), vor echten Nutzern fachlich prüfen lassen.
 * Gelten für ALLE Phasen: weniger Zusatzeinheiten, niedrigere Intensität, kürzere Einheiten.
 */
export const EXPERIENCE_LIMITS = {
  anfaenger: { sessionsDelta: -1, intensityDelta: -1, durationFactor: 0.8 },
  fortgeschritten: { sessionsDelta: 0, intensityDelta: 0, durationFactor: 1 },
  wettkampf: { sessionsDelta: 0, intensityDelta: 0, durationFactor: 1 },
} as const;

/**
 * Wiedereinstieg nach einer Pause – App-Standardwerte (keine Studienzahlen).
 * Die ersten `weeks` Wochen bilden die Phase "einstieg" mit reduziertem Umfang:
 * Zusatzeinheiten × factor (mind. 1), Intensität höchstens maxIntensity, Dauer × factor.
 * Danach geht es mit den normalen Phasen weiter (schrittweise Steigerung).
 */
export const COMEBACK = {
  pause: {
    unter2w: { weeks: 1, factor: 0.85, maxIntensity: 7 },
    '2bis4w': { weeks: 2, factor: 0.75, maxIntensity: 6 },
    '1bis3m': { weeks: 3, factor: 0.6, maxIntensity: 6 },
    '3bis6m': { weeks: 4, factor: 0.5, maxIntensity: 5 },
    ueber6m: { weeks: 4, factor: 0.5, maxIntensity: 5 },
  },
  /**
   * Nach Verletzung/Krankheit OHNE ärztliche Freigabe: konservativer Plan –
   * eine Einstiegswoche mehr und im ganzen Plan höchstens diese Intensität.
   */
  noClearanceExtraWeeks: 1,
  noClearanceMaxIntensity: 6,
} as const;

/**
 * Begriffe für Maximaltests – im Wiedereinstieg und bei Anfängern verboten
 * (Prüfung im Code, Teilwort-Suche, Kleinschreibung).
 */
export const MAX_TEST_TERMS = [
  'maximaltest',
  'maximal-test',
  'maximalkrafttest',
  'maximalkraft-test',
  'maximalkraft test',
  'max-test',
  'maxtest',
  '1rm',
  '1-rm',
  '1 rm',
  'one rep max',
  'one-rep-max',
  'einerwiederholungsmaximum',
  'maximale wiederholung',
  'bis zum muskelversagen',
  'bis zum versagen',
  'all-out-test',
  'cooper-test',
  'cooper test',
];

export const PHASE_INFO: Record<PhaseKey, { name: string; purpose: string }> = {
  einstieg: {
    name: 'Einstieg',
    purpose: 'Nach der Pause behutsam wieder anfangen: wenig Umfang, lockere Intensität, Technik und Beweglichkeit, keine Maximaltests.',
  },
  aufbau: {
    name: 'Aufbau',
    purpose: 'Grundlagen schaffen: allgemeine Kraft, Grundlagenausdauer, Beweglichkeit, Verletzungsvorbeugung.',
  },
  spezifik: {
    name: 'Spezifik',
    purpose: 'Kampfsportspezifisch werden: Schnellkraft, Intervalle im Rundenrhythmus, Kraftausdauer.',
  },
  peak: {
    name: 'Peak',
    purpose: 'Höchste Form: kurze, intensive Reize, Schnelligkeit, Umfang schon leicht senken.',
  },
  taper: {
    name: 'Taper',
    purpose: 'Erholen und frisch werden: Umfang stark senken, nur leichte Aktivierung und Mobilität.',
  },
  belastung: {
    name: 'Belastung',
    purpose: 'Allgemeine Form verbessern ohne Kampftermin: Kraft, Ausdauer, Beweglichkeit – gleichmäßig steigern.',
  },
  entlastung: {
    name: 'Entlastung',
    purpose: 'Erholungswoche im Zyklus: Umfang deutlich senken, locker bewegen, danach beginnt der Zyklus von vorn.',
  },
};

/** Ausrüstung, die immer erlaubt ist. (Hier statt in validate-plan, damit die Prüf-Regeln nicht ins App-Paket gelangen.) */
export const BODYWEIGHT = 'Nur Körpergewicht';
