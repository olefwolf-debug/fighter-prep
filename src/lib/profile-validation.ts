// Prüft die Formulareingaben auf Vollständigkeit und Plausibilität.
// Ob ein Ziel *sicher* erreichbar ist, prüft später das Berechnungsmodul (Schritt 3).

import { INPUT_LIMITS as L } from '@/config/input-limits';
import { WEIGHT_LOSS } from '@/config/weight-loss-config';
import { MAX_YEARS_AHEAD, fightDateBounds } from '@/lib/calendar';
import type { FighterProfile, ProfileDraft, TrainingSession } from '@/types/profile';

export type ValidationErrors = Record<string, string>;

export interface ValidationResult {
  profile: FighterProfile | null;
  errors: ValidationErrors;
}

/** Wandelt "72,5" oder "72.5" in eine Zahl um. Leer oder ungültig → null. */
export function parseNumber(text: string): number | null {
  const cleaned = text.trim().replace(',', '.');
  if (cleaned === '' || !/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  return Number(cleaned);
}

/** Wandelt "TT.MM.JJJJ" in "JJJJ-MM-TT" um. Ungültig → null. */
export function parseGermanDate(text: string): string | null {
  const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [, d, m, y] = match.map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    return null;
  }
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** Wandelt "JJJJ-MM-TT" in "TT.MM.JJJJ" um. */
export function formatGermanDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

export function isValidTime(text: string): boolean {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (!match) return false;
  return Number(match[1]) <= 23 && Number(match[2]) <= 59;
}

function checkRange(
  errors: ValidationErrors,
  key: string,
  text: string,
  min: number,
  max: number,
  label: string,
  unit: string,
): number | null {
  const value = parseNumber(text);
  if (value === null) {
    errors[key] = `Bitte ${label} als Zahl eingeben.`;
    return null;
  }
  if (value < min || value > max) {
    errors[key] = `Bitte einen Wert zwischen ${min} und ${max} ${unit} eingeben.`;
    return null;
  }
  return value;
}

/** Fehlermeldung, wenn ein Text zu lang ist. */
function checkLength(errors: ValidationErrors, key: string, text: string, max: number): void {
  if (text.trim().length > max) errors[key] = `Bitte höchstens ${max} Zeichen (jetzt ${text.trim().length}).`;
}

export function validateDraft(draft: ProfileDraft, today: Date = new Date()): ValidationResult {
  const errors: ValidationErrors = {};

  // Kampfsportart
  let sport = draft.sport;
  if (!sport) errors.sport = 'Bitte eine Kampfsportart wählen.';
  if (sport === 'Andere') {
    sport = draft.sportOther.trim();
    if (!sport) errors.sportOther = 'Bitte die Kampfsportart eintragen.';
    checkLength(errors, 'sportOther', sport, L.sport);
  }

  // Kampfdatum
  const fightDate = parseGermanDate(draft.fightDate);
  if (!fightDate) {
    errors.fightDate = 'Bitte ein gültiges Datum im Format TT.MM.JJJJ eingeben.';
  } else {
    const { minIso, maxIso } = fightDateBounds(today);
    if (fightDate < minIso) {
      errors.fightDate = 'Das Kampfdatum muss frühestens morgen sein.';
    } else if (fightDate > maxIso) {
      errors.fightDate = `Das Kampfdatum darf höchstens ${MAX_YEARS_AHEAD} Jahre in der Zukunft liegen.`;
    }
  }

  // Körperdaten
  const currentWeightKg = checkRange(errors, 'currentWeight', draft.currentWeight, 35, 200, 'das Gewicht', 'kg');
  const targetWeightKg = checkRange(errors, 'targetWeight', draft.targetWeight, 35, 200, 'das Zielgewicht', 'kg');
  const heightCm = checkRange(errors, 'height', draft.height, 120, 230, 'die Größe', 'cm');
  // Körperfett ist freiwillig – leer = wird geschätzt.
  const bodyFatText = (draft.bodyFat ?? '').trim();
  const bodyFatPercent = bodyFatText
    ? checkRange(errors, 'bodyFat', bodyFatText, WEIGHT_LOSS.bodyFatInputRange.min, WEIGHT_LOSS.bodyFatInputRange.max, 'das Körperfett', '%')
    : null;
  const age = checkRange(errors, 'age', draft.age, 12, 80, 'das Alter', 'Jahren');
  if (age !== null && !Number.isInteger(age)) errors.age = 'Bitte das Alter in ganzen Jahren eingeben.';
  if (!draft.sex) errors.sex = 'Bitte auswählen.';

  // Wiegen
  const weighInHours = checkRange(errors, 'weighInHours', draft.weighInHours, 0, 72, 'die Stunden', 'Stunden');

  // Trainingseinheiten
  const trainingSessions: TrainingSession[] = [];
  for (const s of draft.sessions) {
    const prefix = `sessions.${s.id}`;
    if (!s.day) errors[`${prefix}.day`] = 'Bitte einen Tag wählen.';
    if (!isValidTime(s.startTime)) errors[`${prefix}.startTime`] = 'Uhrzeit bitte als HH:MM, z. B. 18:30.';
    const duration = checkRange(errors, `${prefix}.durationMin`, s.durationMin, 15, 300, 'die Dauer', 'Minuten');
    if (s.intensity === null) errors[`${prefix}.intensity`] = 'Bitte die Intensität wählen.';
    checkLength(errors, `${prefix}.type`, s.type, L.short);
    if (s.day && isValidTime(s.startTime) && duration !== null && s.intensity !== null) {
      const [h, m] = s.startTime.trim().split(':');
      trainingSessions.push({
        id: s.id,
        day: s.day,
        startTime: `${h.padStart(2, '0')}:${m}`,
        durationMin: duration,
        intensity: s.intensity,
        type: s.type.trim(),
      });
    }
  }

  if (draft.sessions.length > L.sessions) {
    errors.sessions = `Bitte höchstens ${L.sessions} Trainingseinheiten eintragen.`;
  }

  // Ausrüstung
  checkLength(errors, 'equipmentOther', draft.equipmentOther, L.short);
  checkLength(errors, 'injuries', draft.injuries, L.long);
  const equipment = [...draft.equipment];
  if (draft.equipmentOther.trim()) equipment.push(draft.equipmentOther.trim());

  // Ernährung
  if (draft.nutritionWanted === null) errors.nutritionWanted = 'Bitte Ja oder Nein wählen.';
  if (draft.nutritionWanted && !draft.diet) errors.diet = 'Bitte eine Ernährungsform wählen.';
  if (draft.nutritionWanted && draft.diet === 'andere' && !(draft.dietOther ?? '').trim()) {
    errors.dietOther = 'Bitte deine Ernährungsform eintragen.';
  }
  if (draft.nutritionWanted) {
    checkLength(errors, 'dietOther', draft.dietOther ?? '', L.short);
    checkLength(errors, 'intolerancesOther', draft.intolerancesOther, L.short);
    checkLength(errors, 'dislikes', draft.dislikes, L.long);
  }
  const intolerances = [...draft.intolerances];
  if (draft.intolerancesOther.trim()) intolerances.push(draft.intolerancesOther.trim());

  // Weightcut
  if (draft.weightCutWanted === null) errors.weightCutWanted = 'Bitte Ja oder Nein wählen.';

  if (Object.keys(errors).length > 0) return { profile: null, errors };

  return {
    errors,
    profile: {
      sport,
      fightDate: fightDate!,
      currentWeightKg: currentWeightKg!,
      targetWeightKg: targetWeightKg!,
      heightCm: heightCm!,
      bodyFatPercent,
      age: age!,
      sex: draft.sex as FighterProfile['sex'],
      weighInHoursBeforeFight: weighInHours!,
      trainingSessions,
      equipment,
      injuries: draft.injuries.trim(),
      nutrition: {
        wanted: draft.nutritionWanted!,
        diet: draft.nutritionWanted ? (draft.diet as FighterProfile['nutrition']['diet']) : null,
        dietCustom: draft.nutritionWanted && draft.diet === 'andere' ? (draft.dietOther ?? '').trim() : '',
        intolerances: draft.nutritionWanted ? intolerances : [],
        dislikes: draft.nutritionWanted ? draft.dislikes.trim() : '',
      },
      weightCutWanted: draft.weightCutWanted!,
    },
  };
}
