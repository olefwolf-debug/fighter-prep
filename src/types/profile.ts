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

export const SPORTS = ['Boxen', 'MMA', 'Kickboxen', 'Muay Thai', 'Ringen', 'Judo', 'BJJ', 'Andere'];

export const EQUIPMENT = [
  'Nur Körpergewicht',
  'Kurzhanteln',
  'Langhantel',
  'Kettlebell',
  'Springseil',
  'Sandsack',
  'Klimmzugstange',
  'Laufband / Ergometer',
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
  fightDate: string; // ISO "JJJJ-MM-TT"
  currentWeightKg: number;
  targetWeightKg: number;
  heightCm: number;
  /** Gemessenes Körperfett in % (optional; fehlt es, wird es geschätzt). */
  bodyFatPercent?: number | null;
  age: number;
  sex: Sex;
  weighInHoursBeforeFight: number;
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
  };
  weightCutWanted: boolean;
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
  sportOther: string;
  fightDate: string; // "TT.MM.JJJJ"
  currentWeight: string;
  targetWeight: string;
  height: string;
  /** Körperfett in % (optional). Fehlt in älteren Entwürfen. */
  bodyFat?: string;
  age: string;
  sex: Sex | '';
  weighInHours: string;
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
  weightCutWanted: boolean | null;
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
    sportOther: '',
    fightDate: '',
    currentWeight: '',
    targetWeight: '',
    height: '',
    bodyFat: '',
    age: '',
    sex: '',
    weighInHours: '',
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
    weightCutWanted: null,
  };
}
