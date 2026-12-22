// Sportprofile: Worauf es in der jeweiligen Kampfsportart ankommt.
// Grundlage für den KI-Plan (Teil B der Trainingsqualität) und später für die Sport-Passung im Code.
//
// JEDER Wert hat einen Verweis `ref`: Kürzel aus docs/sources.md oder APP_STANDARD.
// - Wettkampfformate: nur aus offiziellen Regelwerken.
// - Gewichtung 0–3: aus Reviews ABGELEITET (App-Skala, nicht gemessen) – von einer Fachperson prüfen lassen.
// - APP_STANDARD: keine belastbare Quelle, vorsichtige Festlegung der App.

import { INPUT_LIMITS } from '@/config/input-limits';
import type { BodyRegion } from '@/config/injury-regions';
import { promptSafe } from '@/lib/free-text';

import { APP_STANDARD, type Ref } from '@/config/sources';
import type { MethodId } from '@/config/training-methods';
import { decimal, msg, t } from '@/i18n';

export { APP_STANDARD, SOURCE_IDS, type Ref, type SourceId } from '@/config/sources';

/** Leistungsbestimmende Qualitäten (Teil B, Punkt 2). */
export const QUALITIES = [
  'maximalkraft', 'schnellkraftOK', 'schnellkraftUK', 'anaerob', 'aerob',
  'isometrie', 'griff', 'nacken', 'rumpf', 'beweglichkeit',
] as const;
export type Quality = (typeof QUALITIES)[number];

export const QUALITY_LABELS: Record<Quality, string> = {
  maximalkraft: 'Maximalkraft',
  schnellkraftOK: 'Schnellkraft Oberkörper',
  schnellkraftUK: 'Schnellkraft Unterkörper',
  anaerob: 'Anaerobe Kapazität / wiederholte Hochintensität',
  aerob: 'Aerobe Grundlage (Erholung zwischen Aktionen und Runden)',
  isometrie: 'Isometrische Kraft / Kraftausdauer',
  griff: 'Griffkraft',
  nacken: 'Nacken',
  rumpf: 'Rumpf und Rotation',
  beweglichkeit: 'Beweglichkeit',
};

/** Methoden aus Teil C – Parameter und Quellen in src/config/training-methods.ts. */
export { METHOD_IDS, type MethodId } from '@/config/training-methods';

export type Weight = 0 | 1 | 2 | 3;
export interface Weighted { weight: Weight; ref: Ref }

export interface CompetitionFormat {
  label: string;
  rounds: number;
  roundSec: number;
  /** Pause zwischen den Runden (0 = eine Runde). */
  restSec: number;
  note?: string;
  ref: Ref;
}

export interface ConditioningFormat {
  label: string;
  workSec: number;
  restSec: number;
  /** Durchgänge pro Einheit [min, max]. */
  sets: readonly [number, number];
  note?: string;
  ref: Ref;
}

export type InjuryArea = BodyRegion | 'kopf' | 'finger' | 'rippen';

export interface InjuryFocus {
  area: InjuryArea;
  ref: Ref;
}

/** Phasen mit Kampfdatum. Ohne Kampfdatum gelten belastung ≈ aufbau/spezifik, entlastung ≈ taper; vortaper nutzt den Taper-Schwerpunkt. */
export type FightPhase = 'aufbau' | 'spezifik' | 'peak' | 'taper';
export const FIGHT_PHASES: readonly FightPhase[] = ['aufbau', 'spezifik', 'peak', 'taper'];

export type SportStyle = 'schlag' | 'grappling' | 'gemischt';

export interface SportProfile {
  key: string;
  label: string;
  style: SportStyle;
  /** 1. Wettkampfformat (aus Regelwerken). */
  formats: readonly CompetitionFormat[];
  /** Kämpfe pro Wettkampftag (Turnier), falls belegt. */
  boutsPerDay: { min: number; max: number; ref: Ref };
  /** 2. Qualitäten mit Gewichtung 0–3. */
  qualities: Record<Quality, Weighted>;
  /** 3a. Bevorzugte Methoden pro Qualität (Verweis auf Teil C). */
  methods: { byQuality: Partial<Record<Quality, readonly MethodId[]>>; ref: Ref };
  /** 3b. Conditioning im Format der Sportart. */
  conditioning: readonly ConditioningFormat[];
  /** 4. Verletzungsregionen → Prehab und vorsichtig dosierte Übungen. */
  injuries: readonly InjuryFocus[];
  prehab: { items: readonly string[]; ref: Ref };
  careful: { items: readonly string[]; ref: Ref };
  /** 5. Was das Vereinstraining (Sparring/Randori) schon abdeckt. */
  clubOverlap: { covers: readonly string[]; complement: readonly string[]; ref: Ref };
  /** 6. Phasen-Schwerpunkte. */
  phaseFocus: Record<FightPhase, string>;
  phaseFocusRef: Ref;
  /**
   * 7. Wo schwere Maximalkraft, wo eher explosive Schnellkraft (Körperregionen). Maximalkraft verbessert auch die
   * Schnellkraft – im Schlagsport hängt aber vor allem die Beinkraft mit der Schlagkraft zusammen (beattie2022, dunn2022).
   */
  strengthEmphasis: { text: string; ref: Ref };
}

const A = APP_STANDARD;

// ---------------------------------------------------------------------------------------------
// Boxen
// ---------------------------------------------------------------------------------------------
const BOXEN: SportProfile = {
  key: 'boxen',
  label: 'Boxen',
  style: 'schlag',
  formats: [
    { label: msg('Amateur (Elite/Jugend)'), rounds: 3, roundSec: 180, restSec: 60, ref: ['iba2026'] },
    { label: msg('Amateur (Junioren)'), rounds: 3, roundSec: 120, restSec: 60, ref: ['iba2026'] },
    { label: msg('Profi (Titelkampf, bis zu)'), rounds: 12, roundSec: 180, restSec: 60, ref: ['wbc2024'] },
  ],
  boutsPerDay: { min: 1, max: 1, ref: [A] },
  qualities: {
    maximalkraft: { weight: 2, ref: ['beattie2022', 'james2016'] },
    schnellkraftOK: { weight: 3, ref: ['beattie2022', 'chaabene2015'] },
    schnellkraftUK: { weight: 3, ref: ['beattie2022', 'chaabene2015'] },
    anaerob: { weight: 3, ref: ['chaabene2015', 'james2016'] },
    aerob: { weight: 3, ref: ['chaabene2015'] },
    isometrie: { weight: 1, ref: ['chaabene2015'] },
    griff: { weight: 0, ref: [A] },
    nacken: { weight: 1, ref: [A] },
    rumpf: { weight: 2, ref: [A] },
    beweglichkeit: { weight: 1, ref: [A] },
  },
  methods: {
    byQuality: {
      maximalkraft: ['maximalkraft_schwer'],
      schnellkraftOK: ['ballistik_medizinball', 'schnellkraft_kontrast'],
      schnellkraftUK: ['plyometrie', 'schnellkraft_kontrast'],
      anaerob: ['runden_hiit', 'sprint_intervalle'],
      aerob: ['grundlagenausdauer', 'tempo_intervalle'],
      rumpf: ['rotation_explosiv', 'rumpf_anti_rotation'],
      nacken: ['nacken_isometrie'],
    },
    ref: [A],
  },
  conditioning: [
    { label: 'Runden-Intervalle im Amateurformat', workSec: 180, restSec: 60, sets: [3, 6], note: 'Rundenlänge aus dem Regelwerk, Anzahl App-Standard', ref: ['iba2026', A] },
    { label: 'Kurze Serien (Schlagserien, Sprints)', workSec: 10, restSec: 30, sets: [6, 12], ref: [A] },
  ],
  injuries: [
    { area: 'kopf', ref: ['alevras2022', 'donnelly2023'] },
    { area: 'schulter', ref: ['alevras2022'] },
    { area: 'handgelenk', ref: ['alevras2022'] },
  ],
  prehab: {
    items: ['Schulter: Außenrotation und Schulterblatt-Stabilität', 'Handgelenk und Unterarm kräftigen', 'Nacken isometrisch (langsam, ohne Ruck)'],
    ref: ['alevras2022', A],
  },
  careful: { items: ['schwere Drückübungen über Kopf', 'Liegestütz-Varianten auf den Fäusten bei Handgelenkbeschwerden'], ref: [A] },
  clubOverlap: {
    covers: ['Schlagtechnik', 'Runden-Ausdauer im Sparring', 'Beinarbeit'],
    complement: ['Maximalkraft der Beine (wird im Boxen am wenigsten trainiert)', 'Schnellkraft Oberkörper', 'Schulter-Prehab'],
    ref: ['beattie2025', 'beattie2022', A],
  },
  phaseFocus: {
    aufbau: 'Maximalkraft (vor allem Beine), aerobe Grundlage, Schulter-Prehab',
    spezifik: 'Schnellkraft Ober- und Unterkörper, Runden-Intervalle 3:1 Min.',
    peak: 'Schnelle, kurze Schnellkraft-Reize, Runden-Intervalle im Wettkampfformat, wenig Umfang',
    taper: 'Umfang deutlich runter, kurze schnelle Reize, frisch bleiben',
  },
  phaseFocusRef: [A],
  strengthEmphasis: {
    text: 'Schwere Maximalkraft vor allem für Beine und Hüfte (z. B. Kniebeuge-, Kreuzheben-, Hüftstreck-Varianten) – die Beinkraft hängt mit der Schlagkraft zusammen. Oberkörper vor allem explosiv (Medizinball-Würfe, explosive Drückübungen) statt schwer; Oberkörper-Maximalkraft unterscheidet harte und weniger harte Schläger nicht. Muskelmasse nur gezielt aufbauen (Gewichtsklasse).',
    ref: ['beattie2022', 'dunn2022'],
  },
};

// ---------------------------------------------------------------------------------------------
// MMA
// ---------------------------------------------------------------------------------------------
const MMA: SportProfile = {
  key: 'mma',
  label: 'MMA',
  style: 'gemischt',
  formats: [
    { label: msg('Standardkampf'), rounds: 3, roundSec: 300, restSec: 60, ref: ['abc2026'] },
    { label: msg('Titel- oder Hauptkampf'), rounds: 5, roundSec: 300, restSec: 60, ref: ['abc2026'] },
  ],
  boutsPerDay: { min: 1, max: 1, ref: ['abc2026'] },
  qualities: {
    maximalkraft: { weight: 3, ref: ['james2016'] },
    schnellkraftOK: { weight: 3, ref: ['james2016'] },
    schnellkraftUK: { weight: 3, ref: ['james2016'] },
    anaerob: { weight: 3, ref: ['james2016', 'coswig2016'] },
    aerob: { weight: 2, ref: ['james2016', 'delvecchio2011'] },
    isometrie: { weight: 2, ref: ['james2016'] },
    griff: { weight: 2, ref: [A] },
    nacken: { weight: 2, ref: [A] },
    rumpf: { weight: 2, ref: [A] },
    beweglichkeit: { weight: 1, ref: [A] },
  },
  methods: {
    byQuality: {
      maximalkraft: ['maximalkraft_schwer'],
      schnellkraftOK: ['ballistik_medizinball', 'schnellkraft_kontrast'],
      schnellkraftUK: ['plyometrie', 'schnellkraft_kontrast'],
      anaerob: ['runden_hiit', 'sprint_intervalle'],
      aerob: ['tempo_intervalle', 'grundlagenausdauer'],
      isometrie: ['isometrie_halten', 'kraftausdauer_zirkel'],
      griff: ['griff_training'],
      nacken: ['nacken_isometrie'],
      rumpf: ['rotation_explosiv', 'rumpf_anti_rotation'],
    },
    ref: [A],
  },
  conditioning: [
    { label: 'Runden-Intervalle im Kampfformat', workSec: 300, restSec: 60, sets: [3, 5], note: 'Rundenlänge aus dem Regelwerk', ref: ['abc2026', A] },
    { label: 'Aktions-Intervalle (Belastung:Pause ca. 1:3)', workSec: 15, restSec: 45, sets: [8, 15], note: 'Verhältnis aus Zeit-Bewegungs-Analyse, Dauer App-Standard', ref: ['delvecchio2011', A] },
  ],
  injuries: [
    { area: 'kopf', ref: ['lystad2014'] },
    { area: 'handgelenk', ref: ['lystad2014'] },
    { area: 'schulter', ref: [A] },
    { area: 'knie', ref: [A] },
  ],
  prehab: {
    items: ['Handgelenk und Unterarm kräftigen', 'Schulter-Stabilität', 'Nacken isometrisch (langsam, ohne Ruck)', 'Knie: einbeinige Kraft und Stabilität'],
    ref: ['lystad2014', A],
  },
  careful: { items: ['Brücken mit Gewicht auf dem Kopf (Nacken)', 'schwere Überkopf-Übungen nach hartem Sparring'], ref: [A] },
  clubOverlap: {
    covers: ['Technik im Stand und am Boden', 'kampfspezifische Kraftausdauer im Sparring'],
    complement: ['Maximalkraft', 'Schnellkraft', 'gezielte Intervalle statt zusätzlichem Sparring'],
    ref: ['james2016', A],
  },
  phaseFocus: {
    aufbau: 'Maximalkraft, aerobe Grundlage, Prehab',
    spezifik: 'Schnellkraft, Runden-Intervalle 5:1 Min., Griff und Isometrie',
    peak: 'Wettkampfnahe Intervalle, kurze Schnellkraft-Reize, wenig Umfang',
    taper: 'Umfang deutlich runter, kurze schnelle Reize, frisch bleiben',
  },
  phaseFocusRef: [A],
  strengthEmphasis: {
    text: 'Schwere Maximalkraft für Beine und Hüfte (Schlagkraft, Takedowns) und für Zugübungen (Clinch, Grappling); Druck-Übungen des Oberkörpers vor allem explosiv. Maximalkraft unterscheidet höher- von niedrigklassigen Kämpfern.',
    ref: ['james2016', 'beattie2022', A],
  },
};

// ---------------------------------------------------------------------------------------------
// Kickboxen
// ---------------------------------------------------------------------------------------------
const KICKBOXEN: SportProfile = {
  key: 'kickboxen',
  label: 'Kickboxen',
  style: 'schlag',
  formats: [
    { label: msg('Ringsport (K1, Low Kick, Full Contact), Junioren und Senioren'), rounds: 3, roundSec: 120, restSec: 60, ref: ['wako2022'] },
  ],
  boutsPerDay: { min: 1, max: 1, ref: [A] },
  qualities: {
    maximalkraft: { weight: 2, ref: ['james2016'] },
    schnellkraftOK: { weight: 3, ref: ['slimani2017kb'] },
    schnellkraftUK: { weight: 3, ref: ['slimani2017kb'] },
    anaerob: { weight: 3, ref: ['slimani2017kb', 'slimani2017lk'] },
    aerob: { weight: 2, ref: ['slimani2017kb'] },
    isometrie: { weight: 1, ref: [A] },
    griff: { weight: 0, ref: [A] },
    nacken: { weight: 1, ref: [A] },
    rumpf: { weight: 2, ref: [A] },
    beweglichkeit: { weight: 2, ref: [A] },
  },
  methods: {
    byQuality: {
      maximalkraft: ['maximalkraft_schwer'],
      schnellkraftOK: ['ballistik_medizinball'],
      schnellkraftUK: ['plyometrie', 'schnellkraft_kontrast'],
      anaerob: ['runden_hiit', 'sprint_intervalle'],
      aerob: ['tempo_intervalle', 'grundlagenausdauer'],
      rumpf: ['rotation_explosiv', 'rumpf_anti_rotation'],
      beweglichkeit: ['mobilitaet'],
    },
    ref: [A],
  },
  conditioning: [
    { label: 'Runden-Intervalle im Kampfformat', workSec: 120, restSec: 60, sets: [3, 6], note: 'Rundenlänge aus dem Regelwerk', ref: ['wako2022', A] },
    { label: 'Aktions-Intervalle (Belastung:Pause ca. 1:2)', workSec: 10, restSec: 20, sets: [8, 15], ref: ['slimani2017kb', A] },
    { label: 'Hochintensive Sprints (ca. 1:6)', workSec: 5, restSec: 30, sets: [6, 10], ref: ['slimani2017lk', A] },
  ],
  injuries: [
    { area: 'kopf', ref: ['slimani2017kb'] },
    { area: 'sprunggelenk', ref: [A] },
    { area: 'knie', ref: [A] },
    { area: 'handgelenk', ref: [A] },
  ],
  prehab: {
    items: ['Schienbein und Sprunggelenk: Wadenkraft, Balance', 'Hüftbeweglichkeit für Tritte', 'Handgelenk und Unterarm'],
    ref: [A],
  },
  careful: { items: ['viele Sprünge direkt nach hartem Sparring', 'tiefe Dehnung mit Schwung (ballistisch) bei Leistenbeschwerden'], ref: [A] },
  clubOverlap: {
    covers: ['Schlag- und Tritttechnik', 'Runden-Ausdauer im Sparring und an den Pratzen'],
    complement: ['Maximalkraft', 'Schnellkraft der Beine', 'Hüftbeweglichkeit'],
    ref: [A],
  },
  phaseFocus: {
    aufbau: 'Maximalkraft, aerobe Grundlage, Beweglichkeit',
    spezifik: 'Schnellkraft, Runden-Intervalle 2:1 Min., kurze Sprints',
    peak: 'Wettkampfnahe Intervalle, kurze Schnellkraft-Reize, wenig Umfang',
    taper: 'Umfang deutlich runter, kurze schnelle Reize, frisch bleiben',
  },
  phaseFocusRef: [A],
  strengthEmphasis: {
    text: 'Wie im Boxen: schwere Maximalkraft vor allem für Beine und Hüfte (Schläge und Tritte), Oberkörper vor allem explosiv. Für Kickboxen selbst gibt es dazu keine eigene Studie – übertragen aus dem Boxen.',
    ref: ['beattie2022', 'dunn2022', A],
  },
};

// ---------------------------------------------------------------------------------------------
// Muay Thai – kein Review vorhanden: Basis Kickboxen + Regelwerk + Einzelstudien
// ---------------------------------------------------------------------------------------------
const MUAY_THAI: SportProfile = {
  key: 'muaythai',
  label: 'Muay Thai',
  style: 'schlag',
  formats: [
    { label: msg('Amateur Elite'), rounds: 3, roundSec: 180, restSec: 60, ref: ['ifma2026'] },
    { label: msg('Amateur U18'), rounds: 3, roundSec: 120, restSec: 60, ref: ['ifma2026'] },
  ],
  boutsPerDay: { min: 1, max: 3, ref: ['ifma2026'] },
  qualities: {
    maximalkraft: { weight: 2, ref: ['james2016'] },
    schnellkraftOK: { weight: 3, ref: ['slimani2017kb'] },
    schnellkraftUK: { weight: 3, ref: ['slimani2017kb'] },
    anaerob: { weight: 3, ref: ['crisafulli2009', 'slimani2017kb'] },
    aerob: { weight: 2, ref: ['crisafulli2009'] },
    isometrie: { weight: 2, ref: [A] },
    griff: { weight: 2, ref: [A] },
    nacken: { weight: 2, ref: [A] },
    rumpf: { weight: 2, ref: [A] },
    beweglichkeit: { weight: 2, ref: [A] },
  },
  methods: {
    byQuality: {
      maximalkraft: ['maximalkraft_schwer'],
      schnellkraftOK: ['ballistik_medizinball'],
      schnellkraftUK: ['plyometrie', 'schnellkraft_kontrast'],
      anaerob: ['runden_hiit', 'sprint_intervalle'],
      aerob: ['tempo_intervalle', 'grundlagenausdauer'],
      isometrie: ['isometrie_halten'],
      griff: ['griff_training'],
      nacken: ['nacken_isometrie'],
      rumpf: ['rotation_explosiv', 'rumpf_anti_rotation'],
      beweglichkeit: ['mobilitaet'],
    },
    ref: [A],
  },
  conditioning: [
    { label: 'Runden-Intervalle im Kampfformat', workSec: 180, restSec: 60, sets: [3, 5], note: 'Rundenlänge aus dem Regelwerk', ref: ['ifma2026', A] },
    { label: 'Aktions-Intervalle (Belastung:Pause ca. 1:2)', workSec: 10, restSec: 20, sets: [8, 15], note: 'Verhältnis aus dem Kickbox-Review übernommen', ref: ['slimani2017kb', A] },
    { label: 'Clinch-Halten (isometrisch)', workSec: 30, restSec: 30, sets: [4, 8], note: 'keine Studie zum Clinch', ref: [A] },
  ],
  injuries: [
    { area: 'kopf', ref: ['bell2026'] },
    { area: 'sprunggelenk', ref: ['vaseenon2015', 'strotmeyer2016'] },
    { area: 'knie', ref: ['strotmeyer2016'] },
    { area: 'nacken', ref: [A] },
  ],
  prehab: {
    items: ['Wade und Sprunggelenk: Kraft und Dehnung (verkürzte Wade häufig)', 'Schienbein abhärten nur über das Vereinstraining', 'Nacken isometrisch für den Clinch (langsam, ohne Ruck)', 'Hüftbeweglichkeit'],
    ref: ['vaseenon2015', A],
  },
  careful: { items: ['Nacken-Übungen mit Schwung oder schwerem Zusatzgewicht', 'viele Sprünge direkt nach hartem Sparring'], ref: [A] },
  clubOverlap: {
    covers: ['Schlag-, Tritt-, Knie- und Ellbogentechnik', 'Clinch-Arbeit', 'Runden-Ausdauer an den Pratzen'],
    complement: ['Maximalkraft', 'Schnellkraft der Beine', 'Nacken- und Griffkraft vorsichtig ergänzen'],
    ref: [A],
  },
  phaseFocus: {
    aufbau: 'Maximalkraft, aerobe Grundlage, Wade/Sprunggelenk-Prehab',
    spezifik: 'Schnellkraft, Runden-Intervalle 3:1 Min., Clinch-Isometrie',
    peak: 'Wettkampfnahe Intervalle, kurze Schnellkraft-Reize, wenig Umfang',
    taper: 'Umfang deutlich runter, kurze schnelle Reize, frisch bleiben',
  },
  phaseFocusRef: [A],
  strengthEmphasis: {
    text: 'Wie im Boxen: schwere Maximalkraft vor allem für Beine und Hüfte (Schläge, Tritte, Knie), Oberkörper vor allem explosiv; für den Clinch zusätzlich Zug- und Haltekraft. Keine eigene Studie für Muay Thai – übertragen aus dem Boxen.',
    ref: ['beattie2022', 'dunn2022', A],
  },
};

// ---------------------------------------------------------------------------------------------
// Ringen
// ---------------------------------------------------------------------------------------------
const RINGEN: SportProfile = {
  key: 'ringen',
  label: 'Ringen',
  style: 'grappling',
  formats: [
    { label: msg('U20, U23 und Senioren'), rounds: 2, roundSec: 180, restSec: 30, note: 'mind. 20 Min. Pause zwischen zwei Kämpfen; Gewichtsklasse über 2 Tage', ref: ['uww2026'] },
    { label: msg('U15 und U17'), rounds: 2, roundSec: 120, restSec: 30, ref: ['uww2026'] },
  ],
  boutsPerDay: { min: 1, max: 5, ref: ['uww2026', A] },
  qualities: {
    maximalkraft: { weight: 3, ref: ['chaabene2017', 'james2016'] },
    schnellkraftOK: { weight: 2, ref: ['chaabene2017'] },
    schnellkraftUK: { weight: 3, ref: ['chaabene2017'] },
    anaerob: { weight: 3, ref: ['chaabene2017'] },
    aerob: { weight: 2, ref: ['chaabene2017'] },
    isometrie: { weight: 3, ref: ['chaabene2017'] },
    griff: { weight: 3, ref: [A] },
    nacken: { weight: 2, ref: [A] },
    rumpf: { weight: 2, ref: [A] },
    beweglichkeit: { weight: 1, ref: ['chaabene2017'] },
  },
  methods: {
    byQuality: {
      maximalkraft: ['maximalkraft_schwer'],
      schnellkraftOK: ['ballistik_medizinball'],
      schnellkraftUK: ['plyometrie', 'schnellkraft_kontrast'],
      anaerob: ['runden_hiit', 'sprint_intervalle'],
      aerob: ['tempo_intervalle'],
      isometrie: ['isometrie_halten', 'kraftausdauer_zirkel'],
      griff: ['griff_training'],
      nacken: ['nacken_isometrie'],
      rumpf: ['rumpf_anti_rotation'],
    },
    ref: [A],
  },
  conditioning: [
    { label: 'Perioden-Intervalle im Kampfformat', workSec: 180, restSec: 30, sets: [2, 6], note: 'Periodenlänge aus dem Regelwerk; 2 Perioden = 1 Kampf', ref: ['uww2026', A] },
    { label: 'Kurze Explosiv-Intervalle', workSec: 20, restSec: 40, sets: [6, 12], ref: [A] },
  ],
  injuries: [
    { area: 'schulter', ref: ['maunder2025', 'carfagno2026'] },
    { area: 'ellenbogen', ref: ['maunder2025'] },
    { area: 'knie', ref: ['carfagno2026', 'jaeggi2015'] },
    { area: 'nacken', ref: ['carfagno2026', 'hewett2005'] },
  ],
  prehab: {
    items: ['Schulter: Rotatorenmanschette und Schulterblatt', 'Ellbogen-Stabilität', 'Knie: einbeinige Kraft und Landungen', 'Nacken isometrisch (langsam, ohne Ruck)'],
    ref: ['maunder2025', 'carfagno2026', A],
  },
  careful: { items: ['Ringerbrücke mit Zusatzgewicht', 'schwere Überkopf-Übungen nach hartem Training'], ref: [A] },
  clubOverlap: {
    covers: ['viel spezifische Kraftausdauer und Isometrie im Ringen', 'Griffarbeit', 'anaerobe Belastung'],
    complement: ['Maximalkraft', 'Schnellkraft der Beine', 'Schulter-Prehab – keine zusätzliche Griff-Ermüdung vor dem Vereinstraining'],
    ref: ['chaabene2017', A],
  },
  phaseFocus: {
    aufbau: 'Maximalkraft, aerobe Grundlage, Schulter-Prehab',
    spezifik: 'Schnellkraft, Perioden-Intervalle 3 Min./30 s, Griff und Isometrie',
    peak: 'Wettkampfnahe Intervalle, mehrere Kämpfe hintereinander üben, wenig Umfang',
    taper: 'Umfang deutlich runter, kurze schnelle Reize, frisch bleiben',
  },
  phaseFocusRef: [A],
  strengthEmphasis: {
    text: 'Schwere Maximalkraft am ganzen Körper, besonders Beine und Hüfte (Heben, Takedowns) und Zug; dazu explosive Kraft und Haltekraft. Maximalkraft ist im Ringen ein zentrales Merkmal.',
    ref: ['chaabene2017', 'james2016'],
  },
};

// ---------------------------------------------------------------------------------------------
// Judo
// ---------------------------------------------------------------------------------------------
const JUDO: SportProfile = {
  key: 'judo',
  label: 'Judo',
  style: 'grappling',
  formats: [
    { label: msg('Senioren, Junioren, Kadetten'), rounds: 1, roundSec: 240, restSec: 0, note: 'bei Gleichstand Golden Score ohne Zeitlimit; Wiegen am Vortag', ref: ['ijf2023', 'bja2026'] },
  ],
  boutsPerDay: { min: 1, max: 6, ref: ['ijf2023', A] },
  qualities: {
    maximalkraft: { weight: 3, ref: ['james2016', 'franchini2011'] },
    schnellkraftOK: { weight: 2, ref: ['franchini2011'] },
    schnellkraftUK: { weight: 2, ref: [A] },
    anaerob: { weight: 3, ref: ['franchini2011', 'torresluque2016'] },
    aerob: { weight: 2, ref: ['franchini2011'] },
    isometrie: { weight: 2, ref: ['franchini2011'] },
    griff: { weight: 3, ref: [A] },
    nacken: { weight: 1, ref: [A] },
    rumpf: { weight: 2, ref: [A] },
    beweglichkeit: { weight: 1, ref: [A] },
  },
  methods: {
    byQuality: {
      maximalkraft: ['maximalkraft_schwer'],
      schnellkraftOK: ['ballistik_medizinball', 'schnellkraft_kontrast'],
      schnellkraftUK: ['plyometrie'],
      anaerob: ['runden_hiit', 'sprint_intervalle'],
      aerob: ['tempo_intervalle'],
      isometrie: ['isometrie_halten', 'kraftausdauer_zirkel'],
      griff: ['griff_training'],
      rumpf: ['rotation_explosiv', 'rumpf_anti_rotation'],
    },
    ref: [A],
  },
  conditioning: [
    { label: 'Kampf-Intervalle im Wettkampfformat', workSec: 240, restSec: 120, sets: [3, 5], note: 'Kampfdauer aus dem Regelwerk, Pause App-Standard', ref: ['ijf2023', A] },
    { label: 'Kurze Explosiv-Intervalle (Wurfansätze)', workSec: 20, restSec: 10, sets: [6, 10], ref: [A] },
  ],
  injuries: [
    { area: 'knie', ref: ['pocecco2013'] },
    { area: 'schulter', ref: ['pocecco2013'] },
    { area: 'finger', ref: ['pocecco2013'] },
    { area: 'ruecken', ref: ['pocecco2013'] },
  ],
  prehab: {
    items: ['Knie: einbeinige Kraft und Stabilität', 'Schulter-Stabilität', 'Finger und Unterarm kräftigen', 'Unterer Rücken: Rumpfstabilität'],
    ref: ['pocecco2013', A],
  },
  careful: { items: ['schwere Zugübungen bis zum Versagen vor dem Randori (Griff-Ermüdung)', 'Rotation unter hoher Last bei Rückenbeschwerden'], ref: [A] },
  clubOverlap: {
    covers: ['Griffkampf und Kraftausdauer im Randori', 'Wurftechnik', 'anaerobe Belastung'],
    complement: ['Maximalkraft', 'Schnellkraft', 'Knie- und Schulter-Prehab – Griff nur dosiert zusätzlich'],
    ref: [A],
  },
  phaseFocus: {
    aufbau: 'Maximalkraft, aerobe Grundlage, Prehab',
    spezifik: 'Schnellkraft, Kampf-Intervalle 4 Min., Griff-Kraftausdauer',
    peak: 'Wettkampfnahe Intervalle, mehrere Kämpfe hintereinander üben, wenig Umfang',
    taper: 'Umfang deutlich runter, kurze schnelle Reize, frisch bleiben',
  },
  phaseFocusRef: [A],
  strengthEmphasis: {
    text: 'Schwere Maximalkraft für Zug (Griff, Kuzushi) sowie Beine und Hüfte (Würfe); Oberkörper zusätzlich explosiv und kraftausdauernd. Zugübungen nicht bis zum Versagen vor dem Randori.',
    ref: ['franchini2011', 'james2016', A],
  },
};

// ---------------------------------------------------------------------------------------------
// BJJ
// ---------------------------------------------------------------------------------------------
const BJJ: SportProfile = {
  key: 'bjj',
  label: 'BJJ',
  style: 'grappling',
  formats: [
    { label: msg('Erwachsene Weißgurt'), rounds: 1, roundSec: 300, restSec: 0, ref: ['ibjjf2024'] },
    { label: msg('Erwachsene Blaugurt'), rounds: 1, roundSec: 360, restSec: 0, ref: ['ibjjf2024'] },
    { label: msg('Erwachsene Lilagurt'), rounds: 1, roundSec: 420, restSec: 0, ref: ['ibjjf2024'] },
    { label: msg('Erwachsene Braungurt'), rounds: 1, roundSec: 480, restSec: 0, ref: ['ibjjf2024'] },
    { label: msg('Erwachsene Schwarzgurt'), rounds: 1, roundSec: 600, restSec: 0, ref: ['ibjjf2024'] },
    { label: msg('Juvenile (16–17)'), rounds: 1, roundSec: 300, restSec: 0, ref: ['ibjjf2024'] },
  ],
  boutsPerDay: { min: 4, max: 6, ref: ['andreato2017'] },
  qualities: {
    maximalkraft: { weight: 2, ref: ['andreato2017'] },
    schnellkraftOK: { weight: 1, ref: [A] },
    schnellkraftUK: { weight: 1, ref: [A] },
    anaerob: { weight: 2, ref: ['andreato2017'] },
    aerob: { weight: 2, ref: ['andreato2017'] },
    isometrie: { weight: 3, ref: ['andreato2017'] },
    griff: { weight: 3, ref: ['andreato2017', 'andreato2015'] },
    nacken: { weight: 1, ref: [A] },
    rumpf: { weight: 2, ref: [A] },
    beweglichkeit: { weight: 2, ref: [A] },
  },
  methods: {
    byQuality: {
      maximalkraft: ['maximalkraft_schwer'],
      anaerob: ['runden_hiit'],
      aerob: ['grundlagenausdauer', 'tempo_intervalle'],
      isometrie: ['isometrie_halten', 'kraftausdauer_zirkel'],
      griff: ['griff_training'],
      rumpf: ['rumpf_anti_rotation'],
      beweglichkeit: ['mobilitaet'],
    },
    ref: [A],
  },
  conditioning: [
    { label: 'Kampf-Intervalle (Kampfdauer je nach Gurt)', workSec: 300, restSec: 300, sets: [3, 5], note: 'Kampfdauer aus dem Regelwerk (5–10 Min.), 4–6 Kämpfe pro Turniertag', ref: ['ibjjf2024', 'andreato2017', A] },
    { label: 'Griff-Ausdauer (Halten am Gi oder Handtuch)', workSec: 30, restSec: 30, sets: [4, 8], ref: ['andreato2015', A] },
  ],
  injuries: [
    { area: 'knie', ref: ['eustaquio2021', 'santos2024'] },
    { area: 'ellenbogen', ref: ['scoggin2014'] },
    { area: 'schulter', ref: ['santos2024'] },
    { area: 'finger', ref: ['hunker2023'] },
    { area: 'rippen', ref: ['santos2024', 'scoggin2014'] },
  ],
  prehab: {
    items: ['Knie: Innenband-Stabilität, einbeinige Kraft', 'Ellbogen und Schulter: Stabilität', 'Finger und Unterarm kräftigen'],
    ref: ['eustaquio2021', 'scoggin2014', 'hunker2023', A],
  },
  careful: { items: ['zusätzliche Griff-Ermüdung direkt vor dem Vereinstraining', 'schwere Zugübungen bis zum Versagen bei Ellbogenbeschwerden'], ref: [A] },
  clubOverlap: {
    covers: ['viel Griff- und isometrische Kraftausdauer beim Rollen', 'Technik am Boden'],
    complement: ['Maximalkraft', 'aerobe Grundlage für mehrere Kämpfe am Tag', 'Knie- und Ellbogen-Prehab'],
    ref: ['andreato2017', A],
  },
  phaseFocus: {
    aufbau: 'Maximalkraft, aerobe Grundlage, Prehab',
    spezifik: 'Isometrie und Griff-Kraftausdauer, Kampf-Intervalle in der Länge des eigenen Gurts',
    peak: 'Mehrere Kampf-Intervalle hintereinander wie am Turniertag, wenig Umfang',
    taper: 'Umfang deutlich runter, kurze Reize, Griff frisch halten',
  },
  phaseFocusRef: [A],
  strengthEmphasis: {
    text: 'Maximalkraft vor allem für Zug und Hüfte, dazu isometrische Kraft und Griff-Kraftausdauer; schnelle Schnellkraft ist weniger entscheidend als im Schlagsport.',
    ref: ['andreato2017', A],
  },
};

/** Die 7 Sportarten mit eigenem Profil – Schlüssel = Name in SPORTS (src/types/profile.ts). */
export const SPORT_PROFILES = {
  Boxen: BOXEN,
  MMA,
  Kickboxen: KICKBOXEN,
  'Muay Thai': MUAY_THAI,
  Ringen: RINGEN,
  Judo: JUDO,
  BJJ,
} as const satisfies Record<string, SportProfile>;

export type KnownSport = keyof typeof SPORT_PROFILES;
export const KNOWN_SPORTS = Object.keys(SPORT_PROFILES) as KnownSport[];

// ---------------------------------------------------------------------------------------------
// „Andere“: allgemeine Profile – DERZEIT NICHT GENUTZT (Auswahl „Andere“ entfernt, 21.12.2026).
// Bleibt als Sicherheitsnetz: Alte Daten mit unbekannter Sportart bekommen nie ein falsches Sportprofil.
// ---------------------------------------------------------------------------------------------

/** Typ, den der Nutzer bei „Andere“ wählt. */
export const OTHER_SPORT_TYPES = ['schlag', 'grappling', 'gemischt', 'aehnlich'] as const;
export type OtherSportType = (typeof OTHER_SPORT_TYPES)[number];

export const OTHER_SPORT_TYPE_LABELS: Record<OtherSportType, string> = {
  schlag: 'Schlag/Tritt (Standkampf)',
  grappling: 'Wurf/Boden (Grappling)',
  gemischt: 'Gemischt',
  aehnlich: 'Ähnlich wie …',
};

/** Allgemeines Profil aus einer Basis: ohne festes Wettkampfformat (das kennt die App nicht). */
function generic(base: SportProfile, key: string, label: string, extraRef: Ref): SportProfile {
  const generalFormat: CompetitionFormat = {
    label: 'Allgemein (Format der Sportart unbekannt)',
    rounds: base.formats[0].rounds,
    roundSec: base.formats[0].roundSec,
    restSec: base.formats[0].restSec,
    note: `übernommen aus ${base.label}`,
    ref: [A],
  };
  const qualities = {} as Record<Quality, Weighted>;
  for (const q of QUALITIES) qualities[q] = { weight: base.qualities[q].weight, ref: [...base.qualities[q].ref, ...extraRef] };
  return {
    ...base,
    key,
    label,
    formats: [generalFormat],
    boutsPerDay: { ...base.boutsPerDay, ref: [A] },
    qualities,
    conditioning: base.conditioning.map((c) => ({ ...c, note: `übernommen aus ${base.label}`, ref: [A] })),
  };
}

/** Schlag/Tritt: Kickbox-Profil, gestützt durch Reviews zu Taekwondo und Karate. */
export const GENERIC_STRIKING = generic(KICKBOXEN, 'allgemein-schlag', 'Allgemeiner Standkampf (Schlag/Tritt)', ['bridge2014', 'chaabene2012']);
/** Wurf/Boden: Judo-Profil als Basis (Grappling mit Stand- und Bodenanteil). */
export const GENERIC_GRAPPLING = generic(JUDO, 'allgemein-grappling', 'Allgemeines Grappling (Wurf/Boden)', ['james2016']);
/** Gemischt: MMA-Profil als Basis. */
export const GENERIC_MIXED = generic(MMA, 'allgemein-gemischt', 'Allgemeiner Kampfsport (gemischt)', ['james2016']);

export interface SportSelection {
  /** Gewählte Sportart oder bei „Andere“ der Freitext. */
  sport: string;
  /** Nur bei „Andere“: welchem Typ die Sportart am nächsten kommt. Fehlt er (alte Profile), gilt „Gemischt“. */
  otherType?: OtherSportType;
  /** Nur bei otherType „aehnlich“. */
  similarTo?: string;
}

export interface ResolvedSport {
  profile: SportProfile;
  /** true = allgemeines Profil (Sportart ohne eigenes Profil). */
  generic: boolean;
  /** Bereinigter Name für Anzeige und Prompt (spitze Klammern maskiert). */
  displayName: string;
  /** Hinweis für den Plan, wenn ein allgemeines Profil verwendet wird. */
  notice?: string;
}

function isKnownSport(s: unknown): s is KnownSport {
  return typeof s === 'string' && Object.prototype.hasOwnProperty.call(SPORT_PROFILES, s);
}

/**
 * Wählt das Sportprofil. Bei „Andere“ wird der Freitext nur als Name verwendet (bereinigt, gekürzt,
 * spitze Klammern maskiert) – er beeinflusst nie, welches Profil gewählt wird.
 */
export function resolveSportProfile(sel: SportSelection): ResolvedSport {
  if (isKnownSport(sel.sport)) {
    return { profile: SPORT_PROFILES[sel.sport], generic: false, displayName: sel.sport };
  }
  const cleaned = promptSafe(sel.sport ?? '', INPUT_LIMITS.sport);
  const displayName = cleaned && cleaned !== 'Andere' ? cleaned : 'deine Sportart';
  const type: OtherSportType = OTHER_SPORT_TYPES.includes(sel.otherType as OtherSportType)
    ? (sel.otherType as OtherSportType)
    : 'gemischt';

  let profile: SportProfile;
  let basis: string;
  if (type === 'aehnlich' && isKnownSport(sel.similarTo)) {
    profile = { ...SPORT_PROFILES[sel.similarTo], key: `aehnlich-${SPORT_PROFILES[sel.similarTo].key}` };
    basis = `dem Profil für ${sel.similarTo}`;
  } else if (type === 'schlag') {
    profile = GENERIC_STRIKING;
    basis = 'einem allgemeinen Profil für Standkampf (Schlag/Tritt)';
  } else if (type === 'grappling') {
    profile = GENERIC_GRAPPLING;
    basis = 'einem allgemeinen Profil für Grappling (Wurf/Boden)';
  } else {
    profile = GENERIC_MIXED;
    basis = 'einem allgemeinen Profil für gemischten Kampfsport';
  }
  return {
    profile,
    generic: true,
    displayName,
    notice: `Für „${displayName}“ gibt es kein eigenes Sportprofil. Dein Plan beruht auf ${basis}.`,
  };
}

// ---------------------------------------------------------------------------------------------
// Eigenes Kampfformat (Runden × Minuten, vom Nutzer eingegeben)
// ---------------------------------------------------------------------------------------------

/** Ab dieser Abweichung der Gesamt-Kampfzeit wird die Intensität angepasst (APP_STANDARD). */
export const FORMAT_INTENSITY_THRESHOLD = 0.25;

export interface FightFormatPlan {
  /** Das Format, das die App verwendet (eigenes oder Standard). */
  rounds: number;
  roundSec: number;
  restSec: number;
  /** Das Regelwerk-Format, das dem eigenen am nächsten kommt. */
  nearest: CompetitionFormat;
  /** true = eigenes Format weicht vom nächsten Regelwerk-Format ab. */
  custom: boolean;
  /** Conditioning, an das eigene Format angepasst. */
  conditioning: ConditioningFormat[];
  /** Hinweis zur Intensität, wenn die Kampfzeit deutlich länger/kürzer ist; sonst null. */
  intensityHint: 'laenger' | 'kuerzer' | null;
}

const totalSec = (rounds: number, roundSec: number) => rounds * roundSec;

/** Abstand zweier Formate: relative Abweichung von Rundenlänge und Gesamt-Kampfzeit (beides zählt). */
function formatDistance(f: CompetitionFormat, rounds: number, roundSec: number): number {
  const round = Math.abs(f.roundSec - roundSec) / Math.max(f.roundSec, roundSec);
  const total = Math.abs(totalSec(f.rounds, f.roundSec) - totalSec(rounds, roundSec)) / Math.max(totalSec(f.rounds, f.roundSec), totalSec(rounds, roundSec));
  return round + total;
}

/**
 * Nimmt das Regelwerk-Format, das dem eigenen am nächsten kommt, und passt die Runden-Intervalle
 * an die eigene Rundenlänge an. Pause zwischen den Runden: aus dem nächsten Regelwerk-Format.
 * Durchgänge pro Einheit werden nie mehr als im Profil vorgesehen (Sicherheit).
 */
export function fightFormatPlan(profile: SportProfile, own?: { rounds: number; roundMin: number } | null): FightFormatPlan {
  const standard = profile.formats[0];
  if (!own) {
    return { rounds: standard.rounds, roundSec: standard.roundSec, restSec: standard.restSec, nearest: standard, custom: false, conditioning: [...profile.conditioning], intensityHint: null };
  }
  const roundSec = Math.round(own.roundMin * 60);
  const nearest = [...profile.formats].sort((a, b) => formatDistance(a, own.rounds, roundSec) - formatDistance(b, own.rounds, roundSec))[0];
  const custom = nearest.rounds !== own.rounds || nearest.roundSec !== roundSec;
  // Pause: bei Formaten mit nur einer Runde (Judo, BJJ) gibt es keine; sonst die des nächsten Formats, mindestens 30 s.
  const restSec = own.rounds > 1 ? Math.max(30, nearest.restSec) : 0;

  const roundFormatSec = new Set(profile.formats.map((f) => f.roundSec));
  const conditioning = profile.conditioning.map((c): ConditioningFormat => {
    if (!custom || !roundFormatSec.has(c.workSec)) return c;
    const max = Math.min(c.sets[1], Math.max(c.sets[0], own.rounds));
    const min = Math.min(c.sets[0], max);
    return {
      ...c,
      label: `${c.label} (an dein Format angepasst)`,
      workSec: roundSec,
      restSec: own.rounds > 1 ? restSec : c.restSec,
      sets: [min, max],
      note: `angepasst an ${own.rounds} × ${fmtMin(own.roundMin)} Min.; nächstes Regelwerk-Format: ${nearest.label}`,
      ref: [...c.ref.filter((r) => r !== A), A],
    };
  });

  const diff = totalSec(own.rounds, roundSec) / totalSec(nearest.rounds, nearest.roundSec) - 1;
  const intensityHint = diff > FORMAT_INTENSITY_THRESHOLD ? 'laenger' : diff < -FORMAT_INTENSITY_THRESHOLD ? 'kuerzer' : null;
  return { rounds: own.rounds, roundSec, restSec, nearest, custom, conditioning, intensityHint };
}

const fmtMin = (m: number) => decimal(m);

/** Kurzbeschreibung eines Formats, z. B. „3 × 3 Min., 1 Min. Pause“. */
export function formatLabel(rounds: number, roundSec: number, restSec: number): string {
  const min = fmtMin(roundSec / 60);
  if (rounds <= 1) return t('1 Kampf × {0} Min.', min);
  const rest = restSec >= 60 ? t('{0} Min.', fmtMin(restSec / 60)) : `${restSec} s`;
  return t('{0} × {1} Min., {2} Pause', rounds, min, rest);
}
