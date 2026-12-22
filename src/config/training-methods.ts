// Trainingsmethoden (Teil C): Methode → Parameter → Evidenz.
// Die KI wählt Methoden aus dieser Liste; der Code prüft später (Paket 4) die Parameter.
// Jede Methode hat Quellen (Kürzel aus docs/sources.md) oder APP_STANDARD.
// Die Intensität ist die App-Skala 1–10 (wie im Plan). Die Grenzen der Phase gelten IMMER zusätzlich.

import { APP_STANDARD, type Ref } from '@/config/sources';
import type { PhaseKey } from '@/config/training-config';
import type { SessionKind } from '@/lib/training/session-kinds';
import type { Experience } from '@/types/profile';
import { msg } from '@/i18n';

export const METHOD_IDS = [
  'maximalkraft_schwer', 'kraft_grundlage', 'schnellkraft_kontrast', 'plyometrie', 'ballistik_medizinball', 'rotation_explosiv',
  'runden_hiit', 'sprint_intervalle', 'grundlagenausdauer', 'tempo_intervalle',
  'isometrie_halten', 'kraftausdauer_zirkel', 'griff_training', 'nacken_isometrie', 'rumpf_anti_rotation', 'mobilitaet',
] as const;
export type MethodId = (typeof METHOD_IDS)[number];

export type Range = readonly [number, number];

export interface MethodParams {
  /** Sätze bzw. Durchgänge pro Übung. */
  sets?: Range;
  /** Wiederholungen pro Satz (bei Isometrie: Sekunden halten → holdSec). */
  reps?: Range;
  /** Last in % des Maximums (1RM). */
  loadPct1RM?: Range;
  /** Wiederholungen in Reserve (wie viele noch gingen). */
  rir?: Range;
  /** Halten in Sekunden (Isometrie). */
  holdSec?: Range;
  /** Belastung und Pause in Sekunden (Intervalle). */
  workSec?: Range;
  restSec?: Range;
  /** Gesamtdauer der Methode in Minuten (Ausdauer, Mobilität). */
  durationMin?: Range;
  /** Intensität auf der App-Skala 1–10. */
  intensity: Range;
  /** Wie oft pro Woche im ZUSATZtraining (das Vereinstraining zählt schon mit). */
  perWeek: Range;
}

export interface TrainingMethod {
  id: MethodId;
  label: string;
  goal: string;
  /** Art der Einheit im Plan. */
  kinds: readonly SessionKind[];
  params: MethodParams;
  /** Ab welchem Erfahrungsstand. */
  minExperience: Experience;
  /** Ersatz für Anfänger (statt der Methode selbst). */
  beginnerAlternative?: MethodId;
  /** Erst ab diesem Alter (sonst Ersatz bzw. weglassen). */
  minAge?: number;
  /** In welchen Phasen die Methode sinnvoll ist. */
  phases: readonly PhaseKey[];
  /** Kurzer Hinweis für die KI (Ausführung, Vorsicht). */
  note: string;
  ref: Ref;
  /** Evidenzstufe der wichtigsten Quelle. */
  evidence: 'SR/MA' | 'RCT' | 'NR' | 'Position Stand' | 'APP_STANDARD';
}

const A = APP_STANDARD;
const ALL_LOAD: PhaseKey[] = ['einstieg', 'aufbau', 'spezifik', 'peak', 'vortaper', 'belastung'];

export const TRAINING_METHODS: Record<MethodId, TrainingMethod> = {
  maximalkraft_schwer: {
    id: 'maximalkraft_schwer',
    label: msg('Maximalkraft (schwer, wenige Wiederholungen)'),
    goal: 'Maximalkraft steigern, Grundlage für Schnellkraft',
    kinds: ['kraft'],
    params: { sets: [2, 5], reps: [2, 6], loadPct1RM: [80, 90], rir: [1, 3], restSec: [180, 300], intensity: [7, 8], perWeek: [1, 2] },
    minExperience: 'fortgeschritten',
    beginnerAlternative: 'kraft_grundlage',
    minAge: 18,
    phases: ['aufbau', 'spezifik', 'peak', 'vortaper', 'belastung'],
    note: 'Schwer, aber mit Reserve: z. B. 3 Wdh. mit einem Gewicht, das 4–5 Mal ginge. Verbessert auch die Schnellkraft. Welche Körperregion schwer trainiert wird, steht im Kraft-Schwerpunkt der Sportart. In Peak und Taper nur wenige Sätze; letzte schwere Einheit spätestens 2 Tage vor dem Kampf. Mehrgelenkige Übungen zuerst in der Einheit.',
    ref: ['acsm2026', 'hartmann2015', 'acsm2009', 'cidcalfucura2023', 'robinson2024', 'grgic2022', 'beattie2022'],
    evidence: 'Position Stand',
  },
  kraft_grundlage: {
    id: 'kraft_grundlage',
    label: msg('Kraft-Grundlage (mittlere Last, saubere Technik)'),
    goal: 'Kraft und Technik aufbauen (Anfänger, Jugendliche, Wiedereinstieg)',
    kinds: ['kraft'],
    params: { sets: [2, 3], reps: [8, 12], rir: [2, 4], restSec: [60, 120], intensity: [5, 7], perWeek: [1, 2] },
    minExperience: 'anfaenger',
    phases: ALL_LOAD,
    note: 'Technik vor Gewicht. Bei Jugendlichen nur mit Körpergewicht oder leichten Lasten.',
    ref: ['acsm2009', 'acsm2026'],
    evidence: 'Position Stand',
  },
  schnellkraft_kontrast: {
    id: 'schnellkraft_kontrast',
    label: msg('Schnellkraft mit Lasten (explosiv)'),
    goal: 'Kraft schnell entfalten (Schlag, Tritt, Wurf, Takedown)',
    kinds: ['kraft'],
    params: { sets: [3, 5], reps: [3, 6], loadPct1RM: [30, 70], rir: [3, 5], restSec: [120, 240], intensity: [6, 8], perWeek: [1, 2] },
    minExperience: 'fortgeschritten',
    beginnerAlternative: 'ballistik_medizinball',
    phases: ['spezifik', 'peak', 'vortaper', 'belastung'],
    note: 'Jede Wiederholung so schnell wie möglich; aufhören, wenn das Tempo sinkt. Nicht in derselben Einheit wie harte Ausdauer.',
    ref: ['swinton2024', 'acsm2026', 'hartmann2015', 'schumann2022', 'jukic2023'],
    evidence: 'SR/MA',
  },
  plyometrie: {
    id: 'plyometrie',
    label: msg('Sprungtraining (Plyometrie)'),
    goal: 'Schnellkraft der Beine, Sprung- und Antrittskraft',
    kinds: ['kraft', 'intervalle'],
    params: { sets: [3, 6], reps: [5, 10], restSec: [60, 180], intensity: [6, 8], perWeek: [1, 2] },
    minExperience: 'anfaenger',
    phases: ['aufbau', 'spezifik', 'peak', 'vortaper', 'belastung'],
    note: 'Anfänger: nur niedrige Sprünge mit weicher Landung. Nach schwerem Krafttraining mindestens 3 Stunden Abstand.',
    ref: ['ojedaaravena2023', 'hartmann2015', A],
    evidence: 'SR/MA',
  },
  ballistik_medizinball: {
    id: 'ballistik_medizinball',
    label: msg('Medizinball-Würfe (ballistisch)'),
    goal: 'Schnellkraft Oberkörper und Rumpf mit leichter Last',
    kinds: ['kraft'],
    params: { sets: [3, 5], reps: [3, 8], restSec: [60, 120], intensity: [5, 7], perWeek: [1, 3] },
    minExperience: 'anfaenger',
    phases: ['aufbau', 'spezifik', 'peak', 'vortaper', 'taper', 'belastung'],
    note: 'Leichte Last, maximale Geschwindigkeit. In der Taper-Phase nur wenige, schnelle Würfe.',
    ref: ['swinton2024', 'acsm2026', A],
    evidence: 'SR/MA',
  },
  rotation_explosiv: {
    id: 'rotation_explosiv',
    label: msg('Explosive Rotation'),
    goal: 'Kraftübertragung aus Hüfte und Rumpf (Schlag, Tritt, Wurf)',
    kinds: ['kraft'],
    params: { sets: [2, 4], reps: [4, 8], restSec: [60, 120], intensity: [5, 7], perWeek: [1, 2] },
    minExperience: 'anfaenger',
    phases: ['aufbau', 'spezifik', 'peak', 'vortaper', 'belastung'],
    note: 'Pro Seite. Bewegung aus der Hüfte, Rücken neutral.',
    ref: ['acsm2026', A],
    evidence: 'APP_STANDARD',
  },
  runden_hiit: {
    id: 'runden_hiit',
    label: msg('Runden-Intervalle im Kampfformat'),
    goal: 'Wiederholte Hochintensität und Erholung zwischen Runden',
    kinds: ['intervalle'],
    params: { workSec: [60, 600], restSec: [30, 300], sets: [2, 6], intensity: [7, 9], perWeek: [1, 2] },
    minExperience: 'anfaenger',
    phases: ['spezifik', 'peak', 'vortaper', 'belastung'],
    note: 'Arbeit und Pause wie im Kampfformat des Sportprofils (vom Code berechnet). Als Lauf, Rad oder mit Techniken am Sack.',
    ref: ['vasconcelos2020', 'yue2025'],
    evidence: 'SR/MA',
  },
  sprint_intervalle: {
    id: 'sprint_intervalle',
    label: msg('Kurze Sprints (wiederholt)'),
    goal: 'Anaerobe Leistung, schnelle Erholung zwischen Aktionen',
    kinds: ['intervalle'],
    params: { workSec: [5, 30], restSec: [30, 180], sets: [6, 12], intensity: [8, 9], perWeek: [1, 2] },
    minExperience: 'fortgeschritten',
    phases: ['spezifik', 'peak', 'vortaper', 'belastung'],
    note: 'Lange genug Pause, damit jeder Sprint schnell bleibt.',
    ref: ['vasconcelos2020', 'wen2019', A],
    evidence: 'SR/MA',
  },
  grundlagenausdauer: {
    id: 'grundlagenausdauer',
    label: msg('Lockere Grundlagenausdauer'),
    goal: 'Aerobe Basis und aktive Erholung',
    kinds: ['ausdauer', 'regeneration'],
    params: { durationMin: [20, 45], intensity: [3, 5], perWeek: [1, 2] },
    minExperience: 'anfaenger',
    phases: ['einstieg', 'aufbau', 'taper', 'belastung', 'entlastung', 'vortaper'],
    note: 'Locker, man kann sich noch unterhalten. Für die VO2max wirken Intervalle stärker – diese Einheit dient vor allem der Erholung.',
    ref: ['helgerud2007', A],
    evidence: 'RCT',
  },
  tempo_intervalle: {
    id: 'tempo_intervalle',
    label: msg('Lange Intervalle (z. B. 4 × 4 Min.)'),
    goal: 'VO2max und aerobe Grundlage steigern',
    kinds: ['intervalle', 'ausdauer'],
    params: { workSec: [120, 240], restSec: [120, 180], sets: [3, 5], intensity: [7, 8], perWeek: [1, 2] },
    minExperience: 'anfaenger',
    phases: ['aufbau', 'spezifik', 'belastung'],
    note: 'Ca. 90–95 % der maximalen Herzfrequenz, aktive Pause. Vor allem im Aufbau; kurz vor dem Kampf nicht Hauptfokus.',
    ref: ['helgerud2007', 'wen2019'],
    evidence: 'SR/MA',
  },
  isometrie_halten: {
    id: 'isometrie_halten',
    label: msg('Isometrisches Halten'),
    goal: 'Haltekraft (Clinch, Griff, Positionen am Boden), Sehnen',
    kinds: ['kraft'],
    params: { sets: [3, 5], holdSec: [5, 30], restSec: [60, 120], intensity: [5, 8], perWeek: [1, 3] },
    minExperience: 'anfaenger',
    phases: ['einstieg', 'aufbau', 'spezifik', 'peak', 'vortaper', 'belastung'],
    note: 'Hohe Spannung (für die Sehnen mindestens ca. 70 %), in langer Muskelposition mit besserer Übertragung. Gleichmäßig atmen.',
    ref: ['oranchuk2019', A],
    evidence: 'SR/MA',
  },
  kraftausdauer_zirkel: {
    id: 'kraftausdauer_zirkel',
    label: msg('Kraftausdauer-Zirkel'),
    goal: 'Lokale Kraftausdauer',
    kinds: ['kraft', 'intervalle'],
    params: { sets: [2, 3], reps: [12, 20], loadPct1RM: [40, 60], restSec: [30, 90], intensity: [6, 7], perWeek: [1, 1] },
    minExperience: 'anfaenger',
    phases: ['aufbau', 'belastung'],
    note: 'Sparsam einsetzen: Das Vereinstraining deckt viel Kraftausdauer ab, und viel Zirkeltraining kann Schnellkraft bremsen.',
    ref: ['acsm2009', 'hartmann2015'],
    evidence: 'Position Stand',
  },
  griff_training: {
    id: 'griff_training',
    label: msg('Griffkraft und Griffausdauer'),
    goal: 'Griff für Gi, Clinch und Kontrolle',
    kinds: ['kraft'],
    params: { sets: [2, 4], holdSec: [10, 45], restSec: [60, 120], intensity: [5, 7], perWeek: [1, 2] },
    minExperience: 'anfaenger',
    phases: ['aufbau', 'spezifik', 'belastung'],
    note: 'Nicht direkt vor dem Vereinstraining (Griff soll dort frisch sein). Keine Studie zur besten Dosierung.',
    ref: [A, 'andreato2017'],
    evidence: 'APP_STANDARD',
  },
  nacken_isometrie: {
    id: 'nacken_isometrie',
    label: msg('Nacken isometrisch'),
    goal: 'Nackenkraft in alle Richtungen',
    kinds: ['kraft'],
    params: { sets: [2, 3], holdSec: [5, 15], restSec: [30, 60], intensity: [3, 5], perWeek: [1, 3] },
    minExperience: 'anfaenger',
    phases: ['einstieg', 'aufbau', 'spezifik', 'peak', 'vortaper', 'belastung', 'entlastung'],
    note: 'Nur mit eigener Hand oder Band, langsam aufbauen, kein Ruck, kein schweres Zusatzgewicht. Schutz vor Gehirnerschütterung ist NICHT belegt.',
    ref: ['chavarronieto2021', 'garrett2023', 'eliason2023', A],
    evidence: 'SR/MA',
  },
  rumpf_anti_rotation: {
    id: 'rumpf_anti_rotation',
    label: msg('Rumpf: Anti-Rotation und Stabilität'),
    goal: 'Stabiler Rumpf, Schutz des unteren Rückens',
    kinds: ['kraft', 'mobilitaet'],
    params: { sets: [2, 4], reps: [6, 12], holdSec: [10, 30], restSec: [30, 90], intensity: [3, 6], perWeek: [1, 3] },
    minExperience: 'anfaenger',
    phases: ['einstieg', 'aufbau', 'spezifik', 'peak', 'vortaper', 'taper', 'belastung', 'entlastung'],
    note: 'Pro Seite. Kontrolliert, Rücken neutral.',
    ref: [A],
    evidence: 'APP_STANDARD',
  },
  mobilitaet: {
    id: 'mobilitaet',
    label: msg('Mobilität und Beweglichkeit'),
    goal: 'Bewegungsumfang für Tritte, Guard, Positionen; Erholung',
    kinds: ['mobilitaet', 'regeneration'],
    params: { durationMin: [10, 25], intensity: [1, 3], perWeek: [1, 4] },
    minExperience: 'anfaenger',
    phases: ['einstieg', 'aufbau', 'spezifik', 'peak', 'vortaper', 'taper', 'belastung', 'entlastung'],
    note: 'Ruhig, ohne Schwung dehnen.',
    ref: [A],
    evidence: 'APP_STANDARD',
  },
};

const EXPERIENCE_ORDER: Experience[] = ['anfaenger', 'fortgeschritten', 'wettkampf'];

/**
 * Welche Methode gilt für diesen Kämpfer? Anfänger oder unter dem Mindestalter → Ersatzmethode (falls vorhanden),
 * sonst null (Methode nicht erlaubt).
 */
export function methodFor(id: MethodId, experience: Experience, age: number): TrainingMethod | null {
  const m = TRAINING_METHODS[id];
  const tooYoung = m.minAge !== undefined && age < m.minAge;
  const tooNew = EXPERIENCE_ORDER.indexOf(experience) < EXPERIENCE_ORDER.indexOf(m.minExperience);
  if (!tooYoung && !tooNew) return m;
  return m.beginnerAlternative ? methodFor(m.beginnerAlternative, experience, age) : null;
}

/** Erlaubte Methoden für Phase, Erfahrung und Alter (ohne Doppelte). */
export function methodsForPhase(ids: readonly MethodId[], phase: PhaseKey, experience: Experience, age: number): TrainingMethod[] {
  const out = new Map<MethodId, TrainingMethod>();
  for (const id of ids) {
    const m = methodFor(id, experience, age);
    if (m && m.phases.includes(phase)) out.set(m.id, m);
  }
  return [...out.values()];
}

/**
 * Schnellkraft-Methoden und harte Ausdauer-Methoden: nicht in derselben Einheit
 * (Schnellkraft leidet in derselben Einheit, ab 3 h Abstand nicht mehr – schumann2022, LOAD_RULES.hoursEnduranceToPower).
 * Welche Methode in welche Gruppe gehört, ist App-Standard (Zuordnung nach Ziel der Methode).
 */
export const POWER_METHODS: readonly MethodId[] = ['schnellkraft_kontrast', 'plyometrie', 'ballistik_medizinball', 'rotation_explosiv'];
export const HARD_ENDURANCE_METHODS: readonly MethodId[] = ['runden_hiit', 'sprint_intervalle', 'tempo_intervalle'];

/** Parameter einer Methode → Feld im Antwortformat der KI (Paket 4). */
export const PARAM_FIELDS = {
  sets: 'saetze',
  reps: 'wdh',
  holdSec: 'halten_s',
  workSec: 'belastung_s',
  restSec: 'pause_s',
  durationMin: 'dauer_min',
  loadPct1RM: 'last_prozent_1rm',
  rir: 'rir',
  intensity: 'intensitaet',
} as const satisfies Record<Exclude<keyof MethodParams, 'perWeek'>, string>;
export type ParamKey = keyof typeof PARAM_FIELDS;
export type ParamField = (typeof PARAM_FIELDS)[ParamKey];

/** Diese Parameter dürfen fehlen, auch wenn die Methode einen Bereich hat (z. B. % 1RM bei Körpergewicht). */
export const OPTIONAL_PARAMS: readonly ParamKey[] = ['loadPct1RM'];
