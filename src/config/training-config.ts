import { APP_STANDARD, type Ref } from '@/config/sources';
import { msg } from '@/i18n';

// Grenzen für das ZUSATZtraining (das reguläre Training des Kämpfers bleibt unverändert).
// Diese Werte setzt der Code fest – die KI muss sich daran halten, sonst wird ihr Plan abgelehnt.
// WICHTIG: Vor echten Nutzern von einer Fachperson (Trainer:in / Sportwissenschaft) prüfen lassen.

/**
 * Phasen mit Kampfdatum: aufbau → spezifik → peak → vortaper → taper (Kampfwoche).
 * Ohne Kampfdatum: belastung (3 Wochen) → entlastung (1 Woche), wiederholt sich.
 * Davor optional "einstieg" (Wiedereinstieg nach einer Pause).
 */
export type PhaseKey = 'einstieg' | 'aufbau' | 'spezifik' | 'peak' | 'vortaper' | 'taper' | 'belastung' | 'entlastung';
export const PHASE_KEYS = ['einstieg', 'aufbau', 'spezifik', 'peak', 'vortaper', 'taper', 'belastung', 'entlastung'] as const;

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
    // Taper insgesamt 2 Wochen (bosquet2007): vortaper = vorletzte Woche (Umfang runter, Intensität gehalten),
    // taper = Kampfwoche (leicht, wie bisher).
    taper: 1, // letzte Woche vor dem Kampf (Kampfwoche)
    vortaper: 1, // die Woche davor
    peak: 2, // die 2 Wochen davor
    spezifik: 4, // die 4 Wochen davor
    // alles davor: Aufbau
  },
  /**
   * Kurzes Camp (bis zu so vielen Wochen bis zum Kampf): nur die Kampfwoche als Taper, 1 Woche Peak, der Rest Spezifik.
   * Grund: Ein Taper wirkt nach vorheriger hoher Belastung (vachon2021, pyne2009); 2–4 Wochen weniger Training kosten
   * Form (sousa2019). Die Schwelle 4 ist App-Standard. Entscheidung Ole, 21.12.2026 (docs/entscheidung-phasen-kurze-camps.md).
   */
  shortCampMaxWeeks: 4,
  /** Aufbau und Spezifik nie als einzelne Woche (zu kurz für eine Anpassung, issurin2008). App-Standard. */
  minBuildPhaseWeeks: 2,
  phaseLimits: {
    aufbau: { maxExtraSessionsPerWeek: 3, maxIntensity: 7, maxDurationMin: 60 },
    spezifik: { maxExtraSessionsPerWeek: 3, maxIntensity: 8, maxDurationMin: 60 },
    peak: { maxExtraSessionsPerWeek: 2, maxIntensity: 8, maxDurationMin: 45 },
    // Vortaper: Häufigkeit wie Peak (mujika2003: höchstens ~20 % weniger), Intensität gehalten (bosquet2007),
    // Umfang über kürzere Einheiten gesenkt (45 → 30 Min.). Die KI soll zusätzlich weniger Sätze planen.
    vortaper: { maxExtraSessionsPerWeek: 2, maxIntensity: 8, maxDurationMin: 30 },
    // Kampfwoche: bewusst leicht (Wiegen, Rehydrierung, Erholung) – App-Standard.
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
  // ----- Uhrzeiten und Zeitfenster (21.12.2026) -----
  /** Höchstens so viele freie Zeitfenster pro Wochentag im Formular. */
  maxWindowsPerDay: 2,
  /** Kürzestes Zeitfenster in Minuten (= kürzeste Zusatzeinheit). */
  minWindowMin: 20,
  /**
   * Abstand zwischen zwei Einheiten am selben Tag (Ende der einen bis Beginn der anderen), in Minuten.
   * Nach Ausdauer-/Intervalltraining ist die Kraftleistung bis zu 8 Stunden gemindert (sporer2003);
   * für volle Anpassung empfehlen robineau2016 mindestens 6 Stunden zwischen gegensätzlichen Einheiten.
   * 3 Stunden sind ein App-Standard als Untergrenze, damit Doppeltage überhaupt möglich bleiben –
   * offene Frage an Ole/Fachperson (docs/plan-zeitfenster.md).
   */
  minGapSameDayMin: 180,
  /** Leichte Zusatzeinheit (Mobilität, lockere Erholung bis Intensität lightMaxIntensity): kürzerer Abstand. */
  minGapLightMin: 60,
  lightMaxIntensity: 4,
  /** Ohne Zeitfenster: Zusatzeinheiten nur zwischen diesen Uhrzeiten. */
  earliestStart: '06:00',
  latestEnd: '22:00',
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
  // Englisch und Spanisch (ohne Akzente)
  'max test', 'maximal test', 'maximum strength test', 'max-out', 'max out', 'rep max', 'to failure', 'until failure', 'muscular failure', 'muscle failure',
  'test maximo', 'test de maxima', 'test de fuerza maxima', 'prueba maxima', 'prueba de fuerza maxima', 'repeticion maxima', 'fallo muscular', 'hasta el fallo', 'al fallo', 'test de cooper',
];

export const PHASE_INFO: Record<PhaseKey, { name: string; purpose: string }> = {
  einstieg: {
    name: msg('Einstieg'),
    purpose: msg('Nach der Pause behutsam wieder anfangen: wenig Umfang, lockere Intensität, Technik und Beweglichkeit, keine Maximaltests.'),
  },
  aufbau: {
    name: msg('Aufbau'),
    purpose: msg('Grundlagen schaffen: allgemeine Kraft, Grundlagenausdauer, Beweglichkeit, Verletzungsvorbeugung.'),
  },
  spezifik: {
    name: msg('Spezifik'),
    purpose: msg('Kampfsportspezifisch werden: Schnellkraft, Intervalle im Rundenrhythmus, Kraftausdauer.'),
  },
  peak: {
    name: msg('Peak'),
    purpose: msg('Höchste Form: kurze, intensive Reize, Schnelligkeit, Umfang schon leicht senken.'),
  },
  vortaper: {
    name: msg('Taper'),
    purpose: msg('Frisch werden, ohne Form zu verlieren: Umfang deutlich senken (weniger Sätze, kürzere Einheiten), aber die Intensität halten – kurze, harte, schnelle Reize.'),
  },
  taper: {
    name: msg('Kampfwoche'),
    purpose: msg('Erholen und frisch in den Kampf: nur leichte Aktivierung und Mobilität, nichts Neues, Rücksicht auf Wiegen und Gewicht.'),
  },
  belastung: {
    name: msg('Belastung'),
    purpose: msg('Allgemeine Form verbessern ohne Kampftermin: Kraft, Ausdauer, Beweglichkeit – gleichmäßig steigern.'),
  },
  entlastung: {
    name: msg('Entlastung'),
    purpose: msg('Erholungswoche im Zyklus: Umfang deutlich senken, locker bewegen, danach beginnt der Zyklus von vorn.'),
  },
};

/** Ausrüstung, die immer erlaubt ist. (Hier statt in validate-plan, damit die Prüf-Regeln nicht ins App-Paket gelangen.) */
export const BODYWEIGHT = 'Nur Körpergewicht';

// ---------------------------------------------------------------------------------------------
// Belastung und Regeneration (Teil D) – jeder Wert mit Quelle (Kürzel aus docs/sources.md) oder APP_STANDARD.
// Diese Regeln gehen in den KI-Leitfaden und werden, wo prüfbar, ab Paket 4 im Code geprüft.
// ---------------------------------------------------------------------------------------------


export interface SourcedRule<T> {
  value: T;
  ref: Ref;
  note: string;
}

export const LOAD_RULES = {
  /** Kraft und Schnellkraft mit Reserve: Kraftzuwachs ist über viele RIR ähnlich, Training bis zum Versagen bringt nur mehr Muskelmasse – und Ermüdung fürs Kampftraining. */
  repsInReserveStrength: {
    value: [1, 3] as const,
    ref: ['robinson2024', 'grgic2022', 'jukic2023', APP_STANDARD],
    note: 'Gilt auch für schwere Maximalkraft (80–90 % 1RM): Versagen bringt keinen Kraftvorteil (robinson2024, grgic2022), wer nicht bis zum Versagen geht, springt und sprintet danach besser (jukic2023). Genaue Grenzen 1–3 sind App-Standard.',
  },
  /** Plyometrie am selben Tag nach schwerem Krafttraining frühestens nach … Stunden. */
  hoursStrengthToPlyometrics: { value: 3, ref: ['hartmann2015'], note: 'Review: mindestens 3 h Pause reichen.' },
  /** Harte Ausdauer und Schnellkraft trennen: in derselben Einheit leidet die Schnellkraft, ab 3 h Abstand nicht mehr. */
  hoursEnduranceToPower: {
    value: 3,
    ref: ['schumann2022'],
    note: 'Maximalkraft und Muskelmasse leiden nicht, Schnellkraft schon (vor allem in derselben Einheit). Bei Männern zeigte sich die Beinkraft-Störung stärker als bei Frauen (huiberts2024).',
  },
  /** Zwischen Hypertrophie- und Kraft-/Schnellkrafteinheit für dieselbe Muskulatur. */
  hoursHypertrophyToStrength: { value: 72, ref: ['hartmann2015'], note: 'Gilt, wenn die Muskulatur dazwischen nicht anders belastet wird.' },
  /** Eine kurze, schwere, explosive Einheit ist bis … Tage vor dem Wettkampf möglich. */
  lastHeavyExplosiveDaysBeforeFight: {
    value: 2,
    ref: ['hartmann2015', APP_STANDARD],
    note: 'Review: 1–2 Tage. Die App nimmt 2 Tage, weil in der Kampfwoche Wiegen, Rehydrierung und Erholung Vorrang haben.',
  },
  /** Kraftreize ≥ 80 % 1RM regelmäßig für Fortgeschrittene, mindestens 2 Einheiten pro Woche für Kraftzuwachs. */
  heavyLoadPct1RM: { value: 80, ref: ['acsm2026', 'hartmann2015'], note: 'Gilt für Fortgeschrittene; Anfänger 8–12 Wiederholungen (acsm2009).' },
  /** Kraftsätze pro Woche: mehr Sätze → etwas mehr Kraft (abgestufter Zusammenhang). Für Kämpfer bewusst moderat. */
  strengthSetsPerWeek: {
    value: [4, 10] as const,
    ref: ['ralston2017', 'acsm2026', APP_STANDARD],
    note: 'Pro Hauptübung bzw. Muskelgruppe im ZUSATZtraining. Das Vereinstraining zählt mit, deshalb unter den Werten für reine Kraftsportler; Grenzen App-Standard.',
  },
  /** Keine harte Zusatzeinheit direkt vor hartem Sparring bzw. Randori. */
  noHardBeforeHardClubSession: { value: true, ref: [APP_STANDARD], note: 'Bestehende App-Regel.' },
  /** Mindestens ein kompletter Ruhetag pro Woche. */
  minRestDaysPerWeek: { value: 1, ref: [APP_STANDARD], note: 'Bestehende App-Regel.' },
  /** Entlastungswoche nach 3 Belastungswochen (ohne Kampfdatum). */
  deloadAfterWeeks: { value: TRAINING.cycleLoadWeeks, ref: [APP_STANDARD], note: 'Keine belastbare Quelle für 3:1 gefunden.' },
} satisfies Record<string, SourcedRule<unknown>>;

/**
 * Was die Studien zum Taper sagen. Umgesetzt (Ole, 21.12.2026): Taper = 2 Wochen (vortaper + taper).
 * Vortaper hält die Intensität und senkt den Umfang; die Kampfwoche bleibt bewusst leicht (App-Standard).
 */
export const TAPER_EVIDENCE = {
  weeks: { value: 2, ref: ['bosquet2007'], note: 'Meta-Analyse: ca. 2 Wochen am wirksamsten.' },
  volumeReductionPct: { value: [41, 60] as const, ref: ['bosquet2007'], note: 'Umfang exponentiell senken.' },
  keepIntensity: { value: true, ref: ['bosquet2007', 'mujika2003'], note: 'Intensität halten, nicht senken.' },
  frequencyReductionMaxPct: { value: 20, ref: ['mujika2003'], note: 'Häufigkeit höchstens um ca. 20 % senken.' },
} satisfies Record<string, SourcedRule<unknown>>;

/**
 * Sport-Passung (Paket 4): Der KI-Plan muss erkennbar zur Sportart passen. Prüfung in validate-plan.ts.
 * Alle Werte sind App-Standard (keine Studienzahlen) – die Gewichtungen selbst stammen aus den Sportprofilen.
 */
export const SPORT_FIT = {
  /** Qualitäten mit dieser Gewichtung im Sportprofil müssen im Plan mit einer passenden Methode vorkommen (sofern machbar). */
  topQualityWeight: {
    value: 3,
    ref: [APP_STANDARD],
    note: 'Höchste Stufe der App-Skala 0–3. Nur Pflicht, wenn eine passende Methode für Erfahrung, Alter, Phasen-Intensität und vorhandene Übungen überhaupt möglich ist.',
  },
  /** Nur in diesen Phasen zählen die Pflicht-Schwerpunkte (Taper, Kampfwoche, Einstieg und Entlastung sollen nicht überladen werden). */
  qualityPhases: {
    value: ['aufbau', 'spezifik', 'peak', 'belastung'] as const,
    ref: [APP_STANDARD],
    note: 'Ein Camp nur aus Taper und Kampfwoche hat keine Schwerpunkt-Pflicht; die Relevanz-Regel gilt trotzdem.',
  },
  /** Mindestanteil der Übungen im Plan mit Relevanz 2 („sehr passend“) für die Sportart. */
  minShareTopRelevance: {
    value: 0.4,
    ref: [APP_STANDARD],
    note: 'Gilt nur, wenn die gefilterte Liste genug sehr passende Übungen enthält (minTopRelevanceOptions). Verhindert Pläne, die für jede Sportart gleich aussehen könnten.',
  },
  /** Ab so vielen sehr passenden Übungen in der gefilterten Liste gilt der Mindestanteil. */
  minTopRelevanceOptions: { value: 5, ref: [APP_STANDARD], note: 'Bei sehr wenig Ausrüstung kann die Auswahl klein sein – dann keine Anteils-Pflicht.' },
} satisfies Record<string, SourcedRule<unknown>>;

/** Monitoring für später: Session-RPE = RPE (0–10) × Minuten. */
export const MONITORING = {
  sessionRpe: { value: 'RPE × Minuten', ref: ['foster2001', 'haddad2017', 'slimani2017rpe'], note: 'Gültig auch im Kampfsport.' },
} satisfies Record<string, SourcedRule<unknown>>;
