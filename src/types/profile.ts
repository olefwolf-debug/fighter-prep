// Datentypen für die Eingaben eines Kämpfers.

export type Sex = 'male' | 'female';
export type Weekday = 'mo' | 'di' | 'mi' | 'do' | 'fr' | 'sa' | 'so';
export type DietType = 'omnivor' | 'vegetarisch' | 'vegan' | 'pescetarisch' | 'halal' | 'andere';

export const WEEKDAYS: { value: Weekday; label: string }[] = [
  { value: 'mo', label: 'Mo' },
  { value: 'di', label: 'Di' },
  { value: 'mi', label: 'Mi' },
  { value: 'do', label: 'Do' },
  { value: 'fr', label: 'Fr' },
  { value: 'sa', label: 'Sa' },
  { value: 'so', label: 'So' },
];

// „Andere“ ist bewusst entfernt (Entscheidung Ole, 21.12.2026): Nur Sportarten mit geprüftem Sportprofil,
// damit keine Fehler im Training entstehen.
export const SPORTS = ['Boxen', 'MMA', 'Kickboxen', 'Muay Thai', 'Ringen', 'Judo', 'BJJ'] as const;
export type Sport = (typeof SPORTS)[number];

/** Gehört die Sportart zur Liste? Alte Profile können noch eine selbst eingetragene Sportart haben. */
export const isKnownSport = (s: string): s is Sport => (SPORTS as readonly string[]).includes(s);

export const EQUIPMENT = [
  'Nur Körpergewicht',
  'Kurzhanteln',
  'Langhantel',
  'Kettlebell',
  'Springseil',
  'Sandsack',
  'Klimmzugstange',
  'Medizinball',
  'Widerstandsband',
  'Seil / Handtuch',
  'Laufband / Ergometer',
  'Rudergerät',
  'Assault Bike',
  'Komplettes Fitnessstudio',
];

export const DIETS: { value: DietType; label: string }[] = [
  { value: 'omnivor', label: 'Alles' },
  { value: 'vegetarisch', label: 'Vegetarisch' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'pescetarisch', label: 'Pescetarisch' },
  { value: 'halal', label: 'Halal' },
  { value: 'andere', label: 'Andere' },
];

/** Lesbarer Name der Ernährungsform – bei "Andere" der selbst eingetragene Text. */
export function dietLabel(nutrition: FighterProfile['nutrition']): string {
  if (!nutrition.diet) return '–';
  if (nutrition.diet === 'andere') return nutrition.dietCustom?.trim() || 'Andere';
  return DIETS.find((d) => d.value === nutrition.diet)?.label ?? nutrition.diet;
}

/** Erfahrungsstand im Kampfsport. */
export type Experience = 'anfaenger' | 'fortgeschritten' | 'wettkampf';
export const EXPERIENCES: { value: Experience; label: string }[] = [
  { value: 'anfaenger', label: 'Anfänger' },
  { value: 'fortgeschritten', label: 'Fortgeschritten' },
  { value: 'wettkampf', label: 'Wettkampferfahren' },
];

/** Wiedereinstieg nach einer Pause. */
export type ComebackReason = 'verletzung' | 'krankheit' | 'sonstiges';
export const COMEBACK_REASONS: { value: ComebackReason; label: string }[] = [
  { value: 'verletzung', label: 'Verletzung' },
  { value: 'krankheit', label: 'Krankheit' },
  { value: 'sonstiges', label: 'Sonstiges (z. B. Beruf, Familie, Motivation)' },
];
export type PauseLength = 'unter2w' | '2bis4w' | '1bis3m' | '3bis6m' | 'ueber6m';
export const PAUSE_LENGTHS: { value: PauseLength; label: string }[] = [
  { value: 'unter2w', label: 'unter 2 Wochen' },
  { value: '2bis4w', label: '2–4 Wochen' },
  { value: '1bis3m', label: '1–3 Monate' },
  { value: '3bis6m', label: '3–6 Monate' },
  { value: 'ueber6m', label: 'über 6 Monate' },
];

export interface Comeback {
  reason: ComebackReason;
  pause: PauseLength;
  /** Was war los? (Freitext, wird wie alle Freitexte geschützt an die KI gegeben) */
  note: string;
  /** Ärztliche/physiotherapeutische Freigabe – nur bei Verletzung oder Krankheit, sonst null. */
  clearance: boolean | null;
}

export const INTOLERANCES = ['Laktose', 'Gluten', 'Nüsse', 'Erdnüsse', 'Ei', 'Soja', 'Fisch', 'Meeresfrüchte'];

/** Eine reguläre Trainingseinheit (fertig geprüft). */
export interface TrainingSession {
  id: string;
  day: Weekday;
  startTime: string; // "HH:MM"
  durationMin: number;
  intensity: number; // 1–10
  type: string; // optional, z. B. "Sparring"
}

/** Geprüfte, vollständige Eingaben – Grundlage für alle Berechnungen. */
export interface FighterProfile {
  sport: string;
  /** ISO "JJJJ-MM-TT"; null = noch kein Kampfdatum (allgemeiner Trainingsblock, Ernährung zum Halten). */
  fightDate: string | null;
  currentWeightKg: number;
  /** Zielgewicht beim Wiegen. Ohne Kampfdatum optional (null). */
  targetWeightKg: number | null;
  heightCm: number;
  /** Gemessenes Körperfett in % (optional; fehlt es, wird es geschätzt). */
  bodyFatPercent?: number | null;
  age: number;
  sex: Sex;
  /** null, wenn es kein Kampfdatum gibt. */
  weighInHoursBeforeFight: number | null;
  /** Wiegetag: Tage vor dem Kampf. Nur nötig, wenn die Stunden ihn nicht eindeutig machen. Fehlt in älteren Profilen. */
  weighInDaysBeforeFight?: number | null;
  trainingSessions: TrainingSession[];
  equipment: string[];
  injuries: string;
  nutrition: {
    wanted: boolean;
    diet: DietType | null;
    /** Selbst eingetragene Ernährungsform, wenn diet = 'andere'. */
    dietCustom: string;
    intolerances: string[];
    dislikes: string;
    /** Wöchentlicher Einkaufszettel (nur bei Ernährungsplan). Fehlt in alten Profilen → false. */
    shoppingList?: boolean;
    /** Mahlzeiten pro Tag (4–6, siehe MEALS). Fehlt in alten Profilen → 4. */
    mealsPerDay?: number;
  };
  weightCutWanted: boolean;
  // ----- Neu (20.12.2026). Fehlen in alten Profilen → Standardwerte siehe migrate.ts -----
  /** Erfahrungsstand. Standard für alte Profile: 'fortgeschritten' (= bisheriges Verhalten). */
  experience?: Experience;
  /** Wiedereinstieg nach einer Pause; null = kein Wiedereinstieg. */
  comeback?: Comeback | null;
  /** Anfänger: akuter Cut nur, wenn bestätigt „mit qualifizierter Betreuung“. */
  cutSupervised?: boolean;
  /** „Deine Wünsche & Hinweise“ (Freitext, höchstens 500 Zeichen). */
  wishes?: string;
  /** Eigenes Kampfformat (21.12.2026). null/fehlt = Standard laut Regelwerk des Verbands. */
  fightFormat?: FightFormat | null;
  /**
   * Freie Zeit für Zusatztraining (21.12.2026). null/fehlt = keine Angabe (KI wählt Tage frei).
   * Sonst für jeden Wochentag 0–2 Fenster; leere Liste = an dem Tag keine Zeit.
   */
  availability?: Availability | null;
}

/** Ein freies Zeitfenster, z. B. 06:30–08:00. */
export interface TimeWindow {
  start: string;
  end: string;
}

export type Availability = Record<Weekday, TimeWindow[]>;

/** Zeitfenster im Formular (noch ungeprüft). */
export interface WindowDraft {
  id: string;
  start: string;
  end: string;
}

/** Selbst eingegebenes Kampfformat: Runden und Minuten pro Runde. */
export interface FightFormat {
  rounds: number;
  roundMin: number;
}

/** Eine Trainingseinheit, so wie sie gerade im Formular steht (noch ungeprüft). */
export interface SessionDraft {
  id: string;
  day: Weekday | '';
  startTime: string;
  durationMin: string;
  intensity: number | null;
  type: string;
}

/** Formularzustand (alles noch als Text, so wie eingegeben). */
export interface ProfileDraft {
  sport: string;
  /** Checkbox „Ich habe noch kein Kampfdatum“. Fehlt in älteren Entwürfen. */
  noFightDate?: boolean;
  fightDate: string; // "TT.MM.JJJJ"
  currentWeight: string;
  targetWeight: string;
  height: string;
  /** Körperfett in % (optional). Fehlt in älteren Entwürfen. */
  bodyFat?: string;
  age: string;
  sex: Sex | '';
  weighInHours: string;
  /** Wiegetag (Tage vor dem Kampf), nur wenn die Stunden nicht eindeutig sind. */
  weighInDay?: string;
  sessions: SessionDraft[];
  equipment: string[];
  equipmentOther: string;
  injuries: string;
  nutritionWanted: boolean | null;
  diet: DietType | '';
  dietOther: string;
  intolerances: string[];
  intolerancesOther: string;
  dislikes: string;
  shoppingList?: boolean;
  /** '4' bis '6'. Fehlt in älteren Entwürfen. */
  mealsPerDay?: string;
  weightCutWanted: boolean | null;
  // Neu (fehlen in älteren Entwürfen)
  experience?: Experience | '';
  comebackWanted?: boolean;
  comebackReason?: ComebackReason | '';
  comebackPause?: PauseLength | '';
  comebackNote?: string;
  comebackClearance?: boolean | null;
  cutSupervised?: boolean;
  wishes?: string;
  /** Eigenes Kampfformat (leer = Standard). */
  fightRounds?: string;
  roundMinutes?: string;
  /** „Ich möchte angeben, wann ich Zeit habe“. Fehlt in älteren Entwürfen. */
  availabilityOn?: boolean;
  availability?: Record<Weekday, WindowDraft[]>;
}

export function emptyAvailabilityDraft(): Record<Weekday, WindowDraft[]> {
  return { mo: [], di: [], mi: [], do: [], fr: [], sa: [], so: [] };
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function emptySession(): SessionDraft {
  return { id: newId(), day: '', startTime: '', durationMin: '', intensity: null, type: '' };
}

export function emptyDraft(): ProfileDraft {
  return {
    sport: '',
    fightDate: '',
    currentWeight: '',
    targetWeight: '',
    height: '',
    bodyFat: '',
    age: '',
    sex: '',
    weighInHours: '',
    weighInDay: '',
    sessions: [emptySession()],
    equipment: [],
    equipmentOther: '',
    injuries: '',
    nutritionWanted: null,
    diet: '',
    dietOther: '',
    intolerances: [],
    intolerancesOther: '',
    dislikes: '',
    shoppingList: false,
    mealsPerDay: '4',
    weightCutWanted: null,
    noFightDate: false,
    experience: '',
    comebackWanted: false,
    comebackReason: '',
    comebackPause: '',
    comebackNote: '',
    comebackClearance: null,
    cutSupervised: false,
    wishes: '',
    fightRounds: '',
    roundMinutes: '',
    availabilityOn: false,
    availability: emptyAvailabilityDraft(),
  };
}
