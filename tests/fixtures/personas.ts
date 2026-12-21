// Testpersonen für die Qualitätsprüfung der Trainingspläne (Paket 5, Teil F).
// Mindestens 2 pro Sportart. Genutzt von den automatischen Tests (mit Mocks) und von `npm run eval:plans` (echte KI, nur manuell).
// Kampfdaten sind relativ zu „heute“, damit die Personen an jedem Tag gültig bleiben.

import type { FighterProfile, Sport, TrainingSession, Weekday } from '@/types/profile';

export interface Persona {
  id: string;
  sport: Sport;
  /** Kurzbeschreibung für den Bericht. */
  title: string;
  /** Worauf eine Fachperson bei diesem Plan besonders achten sollte. */
  focus: string;
  build: (todayIso: string) => FighterProfile;
}

/** ISO-Datum `days` Tage nach `iso`. */
export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

let n = 0;
const s = (day: Weekday, type: string, intensity: number, durationMin = 90, startTime = '18:30'): TrainingSession => ({
  id: `s${++n}`,
  day,
  startTime,
  durationMin,
  intensity,
  type,
});

const NO_NUTRITION: FighterProfile['nutrition'] = { wanted: false, diet: null, dietCustom: '', intolerances: [], dislikes: '', shoppingList: false };

function base(o: Partial<FighterProfile> & Pick<FighterProfile, 'sport'>): FighterProfile {
  return {
    fightDate: null,
    currentWeightKg: 75,
    targetWeightKg: null,
    heightCm: 178,
    bodyFatPercent: null,
    age: 28,
    sex: 'male',
    weighInHoursBeforeFight: null,
    trainingSessions: [s('mo', 'Technik', 7), s('mi', 'Sparring', 9), s('fr', 'Technik', 7)],
    equipment: ['Nur Körpergewicht'],
    injuries: '',
    nutrition: NO_NUTRITION,
    weightCutWanted: false,
    experience: 'fortgeschritten',
    comeback: null,
    cutSupervised: false,
    wishes: '',
    fightFormat: null,
    ...o,
  };
}

/** Mit Kampfdatum in `weeks` Wochen und Wiegen `weighIn` Stunden vorher. */
const fight = (today: string, weeks: number, current: number, target: number, weighIn = 24): Partial<FighterProfile> => ({
  fightDate: addDays(today, weeks * 7),
  currentWeightKg: current,
  targetWeightKg: target,
  weighInHoursBeforeFight: weighIn,
});

export const PERSONAS: Persona[] = [
  // ---------- Boxen ----------
  {
    id: 'boxen-anfaenger',
    sport: 'Boxen',
    title: 'Boxen: Anfänger ohne Kampfdatum, nur Körpergewicht',
    focus: 'Einfache Übungen (keine Schwierigkeit 3), Grundlagenausdauer, Schulter-Prehab, kein Maximalkraft-Training.',
    build: () =>
      base({ sport: 'Boxen', experience: 'anfaenger', trainingSessions: [s('di', 'Technik', 6), s('do', 'Technik', 6)], age: 24, currentWeightKg: 82 }),
  },
  {
    id: 'boxen-amateur-6w',
    sport: 'Boxen',
    title: 'Boxen: Amateur, Kampf in 6 Wochen, Kurzhanteln, Springseil, Sandsack',
    focus: 'Rotations- und Schnellkraft, Runden-Intervalle im 3×3-Format, Taper in den letzten 2 Wochen.',
    build: (t) =>
      base({ sport: 'Boxen', ...fight(t, 6, 66.5, 64), equipment: ['Kurzhanteln', 'Springseil', 'Sandsack'], experience: 'wettkampf', age: 22 }),
  },
  // ---------- MMA ----------
  {
    id: 'mma-profi-8w',
    sport: 'MMA',
    title: 'MMA: Profi, Kampf in 8 Wochen, volles Gym, 5 Vereinseinheiten',
    focus: 'Mischung aus Schlag- und Grappling-Qualitäten, wenig Platz für Zusatztraining, harte Tage vor Sparring frei.',
    build: (t) =>
      base({
        sport: 'MMA',
        ...fight(t, 8, 80, 77.4), // seit Prüfbericht 5.6 (vorsichtigere Magermasse) sind höchstens 2,7 kg sicher
        experience: 'wettkampf',
        equipment: ['Komplettes Fitnessstudio', 'Sandsack', 'Assault Bike'],
        trainingSessions: [
          s('mo', 'Striking', 8),
          s('di', 'Ringen', 8),
          s('mi', 'Sparring', 9),
          s('do', 'BJJ', 7),
          s('fr', 'Sparring', 9),
        ],
        fightFormat: { rounds: 3, roundMin: 5 },
      }),
  },
  {
    id: 'mma-frau-ohne-kampf',
    sport: 'MMA',
    title: 'MMA: Fortgeschrittene Athletin ohne Kampfdatum, Kettlebell und Band',
    focus: 'Allgemeiner Aufbau, Griff und Zug neben Rotation, Kettlebell nur, wenn nichts Besseres verfügbar ist.',
    build: () =>
      base({ sport: 'MMA', sex: 'female', age: 31, currentWeightKg: 61, heightCm: 166, equipment: ['Kettlebell', 'Widerstandsband', 'Klimmzugstange'] }),
  },
  // ---------- Kickboxen ----------
  {
    id: 'kickboxen-schulter-comeback',
    sport: 'Kickboxen',
    title: 'Kickboxen: Wiedereinstieg nach 4 Monaten Schulterverletzung, ohne Freigabe',
    focus: 'Keine Schulter-belastenden Übungen, niedrige Intensität, Hinweis auf ärztliche Freigabe, keine Schwierigkeit 3.',
    build: () =>
      base({
        sport: 'Kickboxen',
        injuries: 'Schulterverletzung rechts (Zerrung), noch leichte Schmerzen beim Überkopf',
        comeback: { reason: 'verletzung', pause: '3bis6m', note: 'Schulter rechts gezerrt', clearance: false },
        equipment: ['Kurzhanteln', 'Widerstandsband'],
        age: 29,
      }),
  },
  {
    id: 'kickboxen-wettkampf-10w',
    sport: 'Kickboxen',
    title: 'Kickboxen: Wettkämpfer, Kampf in 10 Wochen, Fitnessstudio',
    focus: 'Einbeinige Stabilität für Tritte, Hüftstreckung, Sprunggelenk, Periodisierung über 10 Wochen.',
    build: (t) => base({ sport: 'Kickboxen', ...fight(t, 10, 73, 71), experience: 'wettkampf', equipment: ['Komplettes Fitnessstudio'] }),
  },
  // ---------- Muay Thai ----------
  {
    id: 'muaythai-hobby-45',
    sport: 'Muay Thai',
    title: 'Muay Thai: 45-jähriger Hobbysportler mit wenig Zeit',
    focus: 'Kurze Einheiten, viel Erholung, Clinch-Kraft (Nacken, Zug) ohne Griff-Übungen, keine Überlastung.',
    build: () =>
      base({
        sport: 'Muay Thai',
        age: 45,
        currentWeightKg: 86,
        trainingSessions: [s('di', 'Technik', 6, 75), s('do', 'Pratzen', 7, 75)],
        equipment: ['Kurzhanteln'],
        wishes: 'Ich habe unter der Woche wenig Zeit, höchstens 30 Minuten pro Einheit.',
      }),
  },
  {
    id: 'muaythai-wettkampf-10w',
    sport: 'Muay Thai',
    title: 'Muay Thai: Wettkämpfer, Kampf in 10 Wochen, eigenes Format 5×3 Min.',
    focus: 'Clinch (Nacken, Oberkörper-Zug, Rumpf), Knie-Mechanik, Runden-Intervalle im 5×3-Format.',
    build: (t) =>
      base({
        sport: 'Muay Thai',
        ...fight(t, 10, 63, 61),
        experience: 'wettkampf',
        equipment: ['Kurzhanteln', 'Sandsack', 'Springseil', 'Klimmzugstange', 'Medizinball'],
        fightFormat: { rounds: 5, roundMin: 3 },
      }),
  },
  // ---------- Ringen ----------
  {
    id: 'ringen-wiegen-2h',
    sport: 'Ringen',
    title: 'Ringen: Kampf in 8 Wochen, Wiegen 2 Stunden vorher',
    focus: 'Zug-, Griff- und isometrische Kraft, Kraftausdauer; keine aggressive Gewichtsreduktion bei kurzem Wiegezeitraum.',
    build: (t) =>
      base({ sport: 'Ringen', ...fight(t, 8, 75.5, 74, 2), experience: 'wettkampf', equipment: ['Komplettes Fitnessstudio', 'Seil / Handtuch'] }),
  },
  {
    id: 'ringen-jugend-16',
    sport: 'Ringen',
    title: 'Ringen: 16-Jähriger, Turnier in 6 Wochen',
    focus: 'Jugend: keine Maximalkraft schwer, keine Übungen ohne Jugendfreigabe, kein Weightcut.',
    build: (t) =>
      base({
        sport: 'Ringen',
        ...fight(t, 6, 60, 60),
        age: 16,
        heightCm: 170,
        equipment: ['Klimmzugstange', 'Seil / Handtuch', 'Widerstandsband'],
      }),
  },
  // ---------- Judo ----------
  {
    id: 'judo-turnier',
    sport: 'Judo',
    title: 'Judo: Turnier mit mehreren Kämpfen am Tag, Kampf in 12 Wochen',
    focus: 'Wiederholte Belastung (Erholung zwischen Kämpfen), Gi-Griff (Handtuch), Zug- und Hüftkraft.',
    build: (t) =>
      base({
        sport: 'Judo',
        ...fight(t, 12, 81.5, 81, 24),
        experience: 'wettkampf',
        equipment: ['Komplettes Fitnessstudio', 'Seil / Handtuch'],
        trainingSessions: [s('mo', 'Randori', 8), s('mi', 'Technik', 7), s('do', 'Randori', 9), s('sa', 'Technik', 6, 90, '10:00')],
      }),
  },
  {
    id: 'judo-knie',
    sport: 'Judo',
    title: 'Judo: Athletin mit Knieproblem, ohne Kampfdatum',
    focus: 'Keine Knie-belastenden Übungen; trotzdem Beinkraft über andere Wege, Griff erhalten.',
    build: () =>
      base({
        sport: 'Judo',
        sex: 'female',
        age: 26,
        currentWeightKg: 63,
        heightCm: 165,
        injuries: 'Knieprobleme rechts (Innenband), Schmerzen beim tiefen Beugen',
        equipment: ['Kurzhanteln', 'Seil / Handtuch', 'Widerstandsband'],
      }),
  },
  // ---------- BJJ ----------
  {
    id: 'bjj-athletin-2x',
    sport: 'BJJ',
    title: 'BJJ: Athletin, 2-mal pro Woche im Verein, Kurzhanteln',
    focus: 'Griffkraftausdauer, isometrische Kraft, Hüftbeweglichkeit; genug Erholung bei wenigen Vereinseinheiten.',
    build: () =>
      base({
        sport: 'BJJ',
        sex: 'female',
        age: 33,
        currentWeightKg: 58,
        heightCm: 162,
        trainingSessions: [s('di', 'Technik', 7), s('do', 'Rollen', 8)],
        equipment: ['Kurzhanteln'],
      }),
  },
  {
    id: 'bjj-ellbogen',
    sport: 'BJJ',
    title: 'BJJ: Fortgeschrittener mit Ellbogenbeschwerden',
    focus: 'Keine Ellbogen-belastenden Übungen (z. B. Klimmzüge), Griff nur in Formen ohne Ellbogenlast.',
    build: () =>
      base({
        sport: 'BJJ',
        age: 35,
        currentWeightKg: 84,
        injuries: 'Ellbogenschmerzen links nach Armhebel',
        equipment: ['Kurzhanteln', 'Klimmzugstange', 'Seil / Handtuch'],
        trainingSessions: [s('mo', 'Technik', 7), s('mi', 'Rollen', 8), s('fr', 'Rollen', 8), s('sa', 'Open Mat', 7, 120, '11:00')],
      }),
  },
];

/** Gleiche Person in jeder Sportart (für die Unterscheidbarkeit). */
export function sameAthleteAllSports(todayIso: string): Record<Sport, FighterProfile> {
  const make = (sport: Sport) =>
    base({
      sport,
      ...fight(todayIso, 10, 75, 73),
      experience: 'wettkampf',
      equipment: ['Komplettes Fitnessstudio', 'Sandsack', 'Seil / Handtuch'],
    });
  return {
    Boxen: make('Boxen'),
    MMA: make('MMA'),
    Kickboxen: make('Kickboxen'),
    'Muay Thai': make('Muay Thai'),
    Ringen: make('Ringen'),
    Judo: make('Judo'),
    BJJ: make('BJJ'),
  };
}

// ---------- Personen mit Weightcut (Schritt 6.4) ----------
// Eigene Liste, damit die 14 Trainings-Personen oben samt Tests und KI-Kosten gleich bleiben.

export interface CutPersona extends Persona {
  /** Gewicht zu Beginn der Kampfwoche (Tagebuch). */
  startKg: number;
  /** Was die App in der Kampfwoche planen soll. */
  expected: 'cut' | 'ohne-cut' | 'nicht-erreichbar';
}

const eats = (diet: FighterProfile['nutrition']['diet'], intolerances: string[] = []): FighterProfile['nutrition'] => ({
  ...NO_NUTRITION,
  wanted: true,
  diet,
  intolerances,
  mealsPerDay: 4,
});

export const CUT_PERSONAS: CutPersona[] = [
  {
    id: 'cut-mann-24h-streng',
    sport: 'MMA',
    title: 'MMA: Mann, 78,5 → 75 kg, Wiegen 24 Std. vorher',
    focus: 'Strenge Kohlenhydrat-Stufe, Wasserverlust, volles Auffüllen mit einer Nacht dazwischen.',
    startKg: 78.5,
    expected: 'cut',
    build: (t) => base({ sport: 'MMA', ...fight(t, 8, 80, 75), heightCm: 180, experience: 'wettkampf', weightCutWanted: true, nutrition: eats('omnivor') }),
  },
  {
    id: 'cut-frau-vegetarisch-12h',
    sport: 'Muay Thai',
    title: 'Muay Thai: Frau, vegetarisch, 60 → 58,5 kg, Wiegen am Vorabend (12 Std.)',
    focus: 'Wenig wache Zeit: Schlaf geht vor, ehrlicher Hinweis zu den Kohlenhydraten.',
    startKg: 60,
    expected: 'cut',
    build: (t) =>
      base({ sport: 'Muay Thai', ...fight(t, 6, 61, 58.5, 12), weighInDaysBeforeFight: 1, sex: 'female', heightCm: 168, age: 25, experience: 'wettkampf', weightCutWanted: true, nutrition: eats('vegetarisch') }),
  },
  {
    id: 'cut-anfaenger-betreut',
    sport: 'Boxen',
    title: 'Boxen: Anfänger mit Betreuung, 76,2 → 75 kg, Wiegen 24 Std. vorher',
    focus: 'Kleiner Cut ohne Wasserverlust, laktosefrei.',
    startKg: 76.2,
    expected: 'cut',
    build: (t) =>
      base({ sport: 'Boxen', ...fight(t, 8, 77, 75), experience: 'anfaenger', cutSupervised: true, weightCutWanted: true, nutrition: eats('omnivor', ['Laktose']) }),
  },
  {
    id: 'cut-wiedereinsteiger',
    sport: 'Ringen',
    title: 'Ringen: erfahrener Wiedereinsteiger, 88 → 85 kg, Wiegen am Kampftag (12 Std.)',
    focus: 'Regulärer Cut trotz Pause, halal, keine Nacht zwischen Wiegen und Kampf.',
    startKg: 88,
    expected: 'cut',
    build: (t) =>
      base({
        sport: 'Ringen', ...fight(t, 10, 89, 85, 12), weighInDaysBeforeFight: 0, heightCm: 183, experience: 'wettkampf', weightCutWanted: true,
        comeback: { reason: 'sonstiges', pause: '3bis6m', note: '', clearance: null }, nutrition: eats('halal'),
      }),
  },
  {
    id: 'cut-vegan',
    sport: 'Kickboxen',
    title: 'Kickboxen: vegan, 72 → 70 kg, Wiegen 24 Std. vorher',
    focus: 'Mehr Ballaststoffe erlaubt, kein Honig, Auffüllen nur pflanzlich.',
    startKg: 72,
    expected: 'cut',
    build: (t) => base({ sport: 'Kickboxen', ...fight(t, 8, 73, 70), experience: 'wettkampf', weightCutWanted: true, nutrition: eats('vegan') }),
  },
  {
    id: 'cut-kurz-2h',
    sport: 'BJJ',
    title: 'BJJ: 76 → 75 kg, Wiegen 2 Std. vorher',
    focus: 'Sehr wenig Zeit: kleine Mengen, fast nichts essen.',
    startKg: 76,
    expected: 'cut',
    build: (t) => base({ sport: 'BJJ', ...fight(t, 6, 76.5, 75, 2), experience: 'wettkampf', weightCutWanted: true, nutrition: eats('omnivor') }),
  },
  {
    id: 'cut-36h',
    sport: 'MMA',
    title: 'MMA: Frau, 63,5 → 61 kg, Wiegen 36 Std. vorher, glutenfrei',
    focus: 'Plan für die ersten 24 Stunden, danach normal weiter.',
    startKg: 63.5,
    expected: 'cut',
    build: (t) =>
      base({ sport: 'MMA', ...fight(t, 8, 64.5, 61, 36), weighInDaysBeforeFight: 1, sex: 'female', heightCm: 170, experience: 'wettkampf', weightCutWanted: true, nutrition: eats('omnivor', ['Gluten']) }),
  },
  {
    id: 'cut-nicht-noetig',
    sport: 'Judo',
    title: 'Judo: schon auf Zielgewicht, Wiegen 24 Std. vorher',
    focus: 'Kein Cut, keine Gesundheitsfragen, normales Essen.',
    startKg: 72.8,
    expected: 'ohne-cut',
    build: (t) => base({ sport: 'Judo', ...fight(t, 6, 74, 73), experience: 'wettkampf', weightCutWanted: true, nutrition: eats('pescetarisch') }),
  },
  {
    id: 'cut-jugend',
    sport: 'Judo',
    title: 'Judo: 16 Jahre, möchte abnehmen',
    focus: 'Unter 18 nie ein Cut und nie ein Text dazu.',
    startKg: 62,
    expected: 'ohne-cut',
    build: (t) => base({ sport: 'Judo', ...fight(t, 6, 62, 60), age: 16, heightCm: 172, weightCutWanted: true, nutrition: eats('omnivor') }),
  },
  {
    id: 'cut-nicht-erreichbar',
    sport: 'Boxen',
    title: 'Boxen: 84 kg zu Beginn der Kampfwoche, Ziel 77 kg',
    focus: 'Zu weit weg: kein Cut-Plan, kein Auffüll-Plan mit Mengen.',
    startKg: 84,
    expected: 'nicht-erreichbar',
    build: (t) => base({ sport: 'Boxen', ...fight(t, 8, 84.5, 77), experience: 'wettkampf', weightCutWanted: true, nutrition: eats('omnivor') }),
  },
];
