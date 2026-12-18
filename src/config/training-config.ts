// Grenzen für das ZUSATZtraining (das reguläre Training des Kämpfers bleibt unverändert).
// Diese Werte setzt der Code fest – die KI muss sich daran halten, sonst wird ihr Plan abgelehnt.
// WICHTIG: Vor echten Nutzern von einer Fachperson (Trainer:in / Sportwissenschaft) prüfen lassen.

export type PhaseKey = 'aufbau' | 'spezifik' | 'peak' | 'taper';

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
  } satisfies Record<PhaseKey, PhaseLimits>,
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

export const PHASE_INFO: Record<PhaseKey, { name: string; purpose: string }> = {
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
};
