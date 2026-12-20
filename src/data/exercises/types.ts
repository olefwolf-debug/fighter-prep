// Übungsbibliothek (Teil A): Typen, Ausrüstung und Belege je Übungsgruppe.
// Jede Übung verweist auf eine Belegs-Gruppe (EVIDENCE). Dort steht, was die Studien zum Nutzen sagen –
// auch wenn der Beleg schwach ist (dann steht es offen da, statt die Übung zu streichen).

import { APP_STANDARD, type Ref } from '@/config/sources';
import type { BodyRegion } from '@/config/injury-regions';
import type { MethodId } from '@/config/training-methods';
import type { Sport } from '@/types/profile';

/** Ausrüstung, die eine Übung braucht. 'keine' = nur Körpergewicht. */
export const AUSRUESTUNG = [
  'keine', 'Kurzhanteln', 'Langhantel', 'Kettlebell', 'Klimmzugstange', 'Widerstandsband', 'Medizinball', 'Sandsack',
  'Seil/Tuch', 'Fahrrad-Ergometer', 'Rudergerät', 'Assault Bike', 'Laufen', 'Springseil',
] as const;
export type Ausruestung = (typeof AUSRUESTUNG)[number];

export type Relevanz = 0 | 1 | 2;
export type Schwierigkeit = 1 | 2 | 3;

/** Wie gut ist der Nutzen für die Leistung (oder den Verletzungsschutz) belegt? */
export type Belegstaerke = 'stark' | 'mittel' | 'schwach' | 'app';

export const EVIDENCE_IDS = [
  'kraft_beine_beidbeinig', 'kraft_einbeinig', 'hueftstreckung_isoliert', 'gewichtheben', 'plyometrie_beine',
  'plyometrie_oberkoerper', 'rotation_medizinball', 'kraft_oberkoerper_druck', 'kraft_oberkoerper_zug', 'rumpf',
  'isometrie', 'nacken', 'griff', 'schutz_oberschenkel', 'schutz_leiste', 'schutz_sprunggelenk', 'schutz_schulter',
  'unterschenkel', 'beweglichkeit', 'kontrast', 'widerstand_sprint', 'kettlebell', 'tragen', 'kampfspezifisch',
  'ausdauer_intervalle',
] as const;
export type EvidenceId = (typeof EVIDENCE_IDS)[number];

export interface EvidenceGroup {
  /** Was die Studien sagen – in einfachen Worten. */
  text: string;
  staerke: Belegstaerke;
  ref: Ref;
}

const A = APP_STANDARD;

export const EVIDENCE: Record<EvidenceId, EvidenceGroup> = {
  kraft_beine_beidbeinig: {
    text: 'Mehr Kniebeuge-Kraft geht mit schnelleren Sprints und höheren Sprüngen einher; beidbeinige Grundübungen bringen den größten Zuwachs an Maximalkraft. Bei Schlagsportlern hängt die Schlagkraft mit der Beinkraft zusammen.',
    staerke: 'stark',
    ref: ['seitz2014', 'suchomel2018', 'asghari2025', 'beattie2022', 'dunn2022'],
  },
  kraft_einbeinig: {
    text: 'Einbeinige Übungen verbessern einbeinige Sprünge stärker, beidbeinige die beidbeinige Kraft; bei Sprint und Richtungswechsel kein Unterschied. → Gute Ergänzung, ersetzt die beidbeinige Grundübung nicht.',
    staerke: 'mittel',
    ref: ['liao2022', 'zhang2023', 'suchomel2018'],
  },
  hueftstreckung_isoliert: {
    text: 'Hip Thrust und Hüftheben machen vor allem in genau dieser Übung stärker; kaum Übertragung auf Kniebeuge oder Sprung, beim Sprint höchstens wenig (geringe Beweissicherheit). → Nur Ergänzung.',
    staerke: 'schwach',
    ref: ['lin2026', 'asghari2025'],
  },
  gewichtheben: {
    text: 'Übungen aus dem Gewichtheben (Umsetzen, Reißen, Hochziehen) steigern die Sprunghöhe stärker als normales Krafttraining und ähnlich wie Sprungtraining. Brauchen gute Technik.',
    staerke: 'stark',
    ref: ['berton2018', 'suchomel2018'],
  },
  plyometrie_beine: {
    text: 'Sprungtraining verbessert bei Kampfsportlern Maximalkraft, Sprunghöhe, Richtungswechsel und sportartspezifische Schnelligkeit; wirkt auch bei Jugendlichen.',
    staerke: 'stark',
    ref: ['ojedaaravena2023', 'ramirezcampillo2023'],
  },
  plyometrie_oberkoerper: {
    text: 'Explosives Oberkörpertraining (Würfe, explosive Liegestütz) verbessert Maximalkraft, Wurfleistung und Muskelmasse der Arme – die Beweissicherheit ist aber gering. Am stärksten belegt für schnelle Armbewegungen ist schweres Training mit der Langhantel.',
    staerke: 'mittel',
    ref: ['garciacarrillo2023', 'hadjisavvas2024'],
  },
  rotation_medizinball: {
    text: 'Rotationswürfe trainieren die Kette Beine–Hüfte–Rumpf–Arm, die auch beim Schlagen wirkt. Studien zu Wurf und Rumpf sind positiv, aber klein; direkte Studien zur Schlagkraft fehlen.',
    staerke: 'mittel',
    ref: ['garciacarrillo2023', 'rodriguezperea2023', 'lin2024', 'beattie2022'],
  },
  kraft_oberkoerper_druck: {
    text: 'Schwere Druckübungen (Bankdrücken) sind am besten für schnelle Armbewegungen belegt; Liegestütz mit Band bringen bei gleicher Anstrengung ähnlich viel Kraft wie Bankdrücken. Schlagkraft hängt mit der Oberkörperkraft zusammen.',
    staerke: 'stark',
    ref: ['hadjisavvas2024', 'calatayud2015', 'suchomel2018', 'dunn2022', 'beattie2022'],
  },
  kraft_oberkoerper_zug: {
    text: 'Ringer, Judoka und BJJ-Kämpfer brauchen viel Zugkraft (Leistungsprofile). Normale Zugübungen bauen diese Kraft auf; Studien zur direkten Wirkung auf Kampferfolg gibt es kaum.',
    staerke: 'mittel',
    ref: ['james2016', 'franchini2011', 'suchomel2018'],
  },
  rumpf: {
    text: 'Rumpftraining verbessert sicher Rumpfausdauer und Gleichgewicht; bei Schlagsportlern zeigen kleine Studien mehr Schlag- und Trittkraft. Auf allgemeine Schnellkraft wirkt es wenig. → Ergänzung, kein Ersatz für Kraft- und Sprungtraining.',
    staerke: 'mittel',
    ref: ['rodriguezperea2023', 'dong2023', 'zhang2025', 'lin2024'],
  },
  isometrie: {
    text: 'Halteübungen machen vor allem in der geübten Position stärker; in langer Muskelposition und mit explosiver Absicht übertragen sie mehr auf Bewegungen. Haltekraft hängt mit Sprung- und Schlagleistung zusammen.',
    staerke: 'mittel',
    ref: ['oranchuk2019', 'lum2020'],
  },
  nacken: {
    text: 'Nackentraining steigert die Nackenkraft deutlich (gut belegt). Ob es vor Gehirnerschütterungen schützt, ist nicht belegt – die App verspricht das nicht.',
    staerke: 'stark',
    ref: ['ivanic2024', 'chavarronieto2021', 'garrett2023'],
  },
  griff: {
    text: 'Im Grappling ermüdet der Griff über mehrere Kämpfe deutlich, und Griffkraft hängt mit der effektiven Kampfzeit zusammen. Studien, die Griff-Training direkt mit Kampfleistung prüfen, fehlen.',
    staerke: 'schwach',
    ref: ['kons2020', 'kons2018', 'franchini2011', A],
  },
  schutz_oberschenkel: {
    text: 'Programme mit Nordic Hamstring Curl halbieren in Studien die Verletzungen der hinteren Oberschenkelmuskeln.',
    staerke: 'stark',
    ref: ['vandyk2019'],
  },
  schutz_leiste: {
    text: 'Ein Programm mit dem Kopenhagen-Seitstütz senkte Leistenprobleme in einer großen Studie um 41 %.',
    staerke: 'stark',
    ref: ['haroy2019'],
  },
  schutz_sprunggelenk: {
    text: 'Gleichgewichtstraining senkt Verstauchungen des Sprunggelenks um etwa ein Drittel, auch nach früheren Verletzungen.',
    staerke: 'stark',
    ref: ['alattar2022', 'rivera2017'],
  },
  schutz_schulter: {
    text: 'Ein Schulterprogramm (Außenrotation, Schulterblatt, Beweglichkeit) senkte Schulterprobleme bei Handballern um 28 %. Insgesamt ist die Studienlage zu Schulterprogrammen aber dünn.',
    staerke: 'mittel',
    ref: ['andersson2017', 'wright2021'],
  },
  unterschenkel: {
    text: 'Waden- und Schienbeinkraft unterstützen Beinarbeit und Absprung. Eigene Studien zu Kampfsportlern fehlen; Grundlage ist allgemeines Krafttraining.',
    staerke: 'app',
    ref: ['suchomel2018', A],
  },
  beweglichkeit: {
    text: 'Regelmäßiges Dehnen vergrößert die Beweglichkeit deutlich (statisch und PNF am meisten). Langfristig schadet es Kraft und Schnellkraft nicht, eher leicht positiv.',
    staerke: 'stark',
    ref: ['konrad2024', 'arntz2023'],
  },
  kontrast: {
    text: 'Eine schwere Übung kann eine folgende explosive Übung kurzfristig verbessern (Nachpotenzierung), am ehesten bei kräftigeren Sportlern und nach einigen Minuten Pause.',
    staerke: 'mittel',
    ref: ['seitzhaff2016', 'suchomel2018'],
  },
  widerstand_sprint: {
    text: 'Sprints gegen Widerstand verbessern die Beschleunigung, aber nicht mehr als normale Sprints. → Abwechslung, kein Muss.',
    staerke: 'mittel',
    ref: ['fernandezgalvan2022'],
  },
  kettlebell: {
    text: 'Kettlebell-Training ist für Maximalkraft begrenzt, fordert aber schnelle Kraftentwicklung und Koordination. Eigene gute Studien zu Kampfsportlern fehlen.',
    staerke: 'schwach',
    ref: ['suchomel2018', A],
  },
  tragen: {
    text: 'Tragen fordert Griff, Rumpf und Ganzkörperspannung. Strongman-Training hat unter den Kraftsportarten das höchste Verletzungsrisiko → nur mit sicherer Technik und mäßigen Lasten.',
    staerke: 'schwach',
    ref: ['serafim2023', A],
  },
  kampfspezifisch: {
    text: 'Bewegungen aus dem Kampf (Sprawl, Aufstehen, Ausheben, Serien am Sack) unter Belastung – abgeleitet aus den Leistungsprofilen der Sportarten. Keine eigenen Trainingsstudien.',
    staerke: 'app',
    ref: ['james2016', A],
  },
  ausdauer_intervalle: {
    text: 'Ausdauer- und Intervallformen sind bei passender Dauer und Intensität weitgehend austauschbar (Entscheidung Ole); die Belege stehen bei den Methoden.',
    staerke: 'stark',
    ref: ['vasconcelos2020', 'helgerud2007', 'wen2019'],
  },
};

export interface Exercise {
  id: string;
  name_de: string;
  /** 2–4 Sätze, eigene Worte. */
  ausfuehrung: string;
  /** 1–3 Technikhinweise. */
  technik: readonly string[];
  methoden: readonly MethodId[];
  /** Alles, was gebraucht wird (UND). ['keine'] = nur Körpergewicht. */
  ausruestung: readonly Ausruestung[];
  belastete_regionen: readonly BodyRegion[];
  schwierigkeit: Schwierigkeit;
  voraussetzung?: string;
  regression_id?: string;
  progression_id?: string;
  /** Relevanz je Sportart: 0 = passt nicht, 1 = sinnvoll, 2 = sehr passend. */
  sport_relevanz: Record<Sport, Relevanz>;
  /** Bei Beschwerden in diesen Regionen nicht vorschlagen. */
  gegenanzeigen: readonly BodyRegion[];
  geeignet_jugendliche: boolean;
  evidenz: EvidenceId;
}

/** Relevanz kurz schreiben – Reihenfolge: Boxen, MMA, Kickboxen, Muay Thai, Ringen, Judo, BJJ. */
export function R(boxen: Relevanz, mma: Relevanz, kick: Relevanz, muay: Relevanz, ringen: Relevanz, judo: Relevanz, bjj: Relevanz): Record<Sport, Relevanz> {
  return { Boxen: boxen, MMA: mma, Kickboxen: kick, 'Muay Thai': muay, Ringen: ringen, Judo: judo, BJJ: bjj };
}

type ExerciseInput = Omit<Exercise, 'gegenanzeigen' | 'geeignet_jugendliche'> & {
  /** Standard: gleich den belasteten Regionen. */
  gegenanzeigen?: readonly BodyRegion[];
  /** Standard: ja. */
  geeignet_jugendliche?: boolean;
};

/** Übung mit Standardwerten anlegen. */
export function ex(e: ExerciseInput): Exercise {
  return {
    ...e,
    gegenanzeigen: e.gegenanzeigen ?? e.belastete_regionen,
    geeignet_jugendliche: e.geeignet_jugendliche ?? true,
  };
}
