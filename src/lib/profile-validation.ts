// Prüft die Formulareingaben auf Vollständigkeit und Plausibilität.
// Ob ein Ziel *sicher* erreichbar ist, prüft später das Berechnungsmodul (Schritt 3).

import { INPUT_LIMITS as L } from '@/config/input-limits';
import { possibleWeighInDays } from '@/lib/calc/fight-dates';
import { MIN_AGE, WEIGHTCUT_AVAILABLE } from '@/config/release';
import { MEALS, validMeals } from '@/config/safety-config';
import { WEIGHT_LOSS } from '@/config/weight-loss-config';
import { MAX_YEARS_AHEAD, fightDateBounds } from '@/lib/calendar';
import { charCount, sanitizeFreeText } from '@/lib/free-text';
import { TRAINING } from '@/config/training-config';
import { availabilityHint, toMin } from '@/lib/training/availability';
import {
  EQUIPMENT,
  INTOLERANCES,
  WEEKDAYS,
  emptyAvailabilityDraft,
  isKnownSport,
  newId,
  type Availability,
  type Comeback,
  type FighterProfile,
  type ProfileDraft,
  type TimeWindow,
  type TrainingSession,
  type Weekday,
  type WindowDraft,
} from '@/types/profile';
import { decimal, t } from '@/i18n';

export type ValidationErrors = Record<string, string>;

const EQUIPMENT_SET = new Set(EQUIPMENT);
const INTOLERANCE_SET = new Set(INTOLERANCES);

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
    errors[key] = t('Bitte {0} als Zahl eingeben.', label);
    return null;
  }
  if (value < min || value > max) {
    errors[key] = t('Bitte einen Wert zwischen {0} und {1} {2} eingeben.', min, max, unit);
    return null;
  }
  return value;
}

/** Fehlermeldung, wenn ein Text zu lang ist. */
function checkLength(errors: ValidationErrors, key: string, text: string, max: number): void {
  if (text.trim().length > max) errors[key] = t('Bitte höchstens {0} Zeichen (jetzt {1}).', max, text.trim().length);
}

export function validateDraft(draft: ProfileDraft, today: Date = new Date()): ValidationResult {
  const errors: ValidationErrors = {};

  // Kampfsportart
  const sport = draft.sport;
  if (!sport) errors.sport = t('Bitte eine Kampfsportart wählen.');
  else if (!isKnownSport(sport)) errors.sport = t('Bitte eine Kampfsportart aus der Liste wählen.');

  // Kampfdatum (entfällt bei „Ich habe noch kein Kampfdatum“)
  const noFight = draft.noFightDate === true;
  const fightDate = noFight ? null : parseGermanDate(draft.fightDate);
  if (noFight) {
    // nichts zu prüfen
  } else if (!fightDate) {
    errors.fightDate = t('Bitte ein gültiges Datum im Format TT.MM.JJJJ eingeben.');
  } else {
    const { minIso, maxIso } = fightDateBounds(today);
    if (fightDate < minIso) {
      errors.fightDate = t('Das Kampfdatum muss frühestens morgen sein.');
    } else if (fightDate > maxIso) {
      errors.fightDate = t('Das Kampfdatum darf höchstens {0} Jahre in der Zukunft liegen.', MAX_YEARS_AHEAD);
    }
  }

  // Uhrzeit des Kampfes ist freiwillig – leer = die Startseite zeigt nur Tage.
  const fightTimeText = noFight ? '' : (draft.fightTime ?? '').trim();
  const fightTime = fightTimeText ? normTime(fightTimeText) : null;
  if (fightTimeText && !fightTime) errors.fightTime = t('Bitte eine gültige Uhrzeit wählen.');

  // Körperdaten
  const currentWeightKg = checkRange(errors, 'currentWeight', draft.currentWeight, 35, 200, t('das Gewicht'), 'kg');
  // Ohne Kampfdatum ist das Zielgewicht freiwillig.
  const targetWeightKg =
    noFight && !draft.targetWeight.trim()
      ? null
      : checkRange(errors, 'targetWeight', draft.targetWeight, 35, 200, t('das Zielgewicht'), 'kg');
  const heightCm = checkRange(errors, 'height', draft.height, 120, 230, t('die Größe'), 'cm');
  // Körperfett ist freiwillig – leer = wird geschätzt.
  const bodyFatText = (draft.bodyFat ?? '').trim();
  const bodyFatPercent = bodyFatText
    ? checkRange(errors, 'bodyFat', bodyFatText, WEIGHT_LOSS.bodyFatInputRange.min, WEIGHT_LOSS.bodyFatInputRange.max, t('das Körperfett'), '%')
    : null;
  const age = checkRange(errors, 'age', draft.age, 12, 80, t('das Alter'), t('Jahren'));
  if (age !== null && !Number.isInteger(age)) errors.age = t('Bitte das Alter in ganzen Jahren eingeben.');
  else if (age !== null && age < MIN_AGE) errors.age = t('Diese Testversion ist erst ab 18 Jahren.');
  if (!draft.sex) errors.sex = t('Bitte auswählen.');

  // Wiegen
  const weighInHours = noFight ? null : checkRange(errors, 'weighInHours', draft.weighInHours, 0, 72, t('die Stunden'), t('Stunden'));
  const dayOptions = weighInHours === null ? [] : possibleWeighInDays(weighInHours);
  const weighInDay = dayOptions.length > 1 ? (dayOptions.find((d) => String(d) === draft.weighInDay) ?? null) : null;
  if (dayOptions.length > 1 && weighInDay === null) errors.weighInDay = t('Bitte auswählen. Sonst kann der Plan um einen Tag falsch liegen.');

  // Trainingseinheiten
  const trainingSessions: TrainingSession[] = [];
  for (const s of draft.sessions) {
    const prefix = `sessions.${s.id}`;
    if (!s.day) errors[`${prefix}.day`] = t('Bitte einen Tag wählen.');
    if (!isValidTime(s.startTime)) errors[`${prefix}.startTime`] = t('Uhrzeit bitte als HH:MM, z. B. 18:30.');
    const duration = checkRange(errors, `${prefix}.durationMin`, s.durationMin, 15, 300, t('die Dauer'), t('Minuten'));
    if (s.intensity === null) errors[`${prefix}.intensity`] = t('Bitte die Intensität wählen.');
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
    errors.sessions = t('Bitte höchstens {0} Trainingseinheiten eintragen.', L.sessions);
  }

  // Freie Zeiten für Zusatztraining (freiwillig)
  const availability = validateAvailability(draft, errors);

  // Ausrüstung
  checkLength(errors, 'equipmentOther', draft.equipmentOther, L.short);
  checkLength(errors, 'injuries', draft.injuries, L.long);
  const equipment = [...draft.equipment];
  if (draft.equipmentOther.trim()) equipment.push(draft.equipmentOther.trim());

  // Ernährung
  if (draft.nutritionWanted === null) errors.nutritionWanted = t('Bitte Ja oder Nein wählen.');
  if (draft.nutritionWanted && !draft.diet) errors.diet = t('Bitte eine Ernährungsform wählen.');
  if (draft.nutritionWanted && draft.diet === 'andere' && !(draft.dietOther ?? '').trim()) {
    errors.dietOther = t('Bitte deine Ernährungsform eintragen.');
  }
  if (draft.nutritionWanted) {
    checkLength(errors, 'dietOther', draft.dietOther ?? '', L.short);
    checkLength(errors, 'intolerancesOther', draft.intolerancesOther, L.short);
    checkLength(errors, 'dislikes', draft.dislikes, L.long);
  }
  const intolerances = [...draft.intolerances];
  if (draft.intolerancesOther.trim()) intolerances.push(draft.intolerancesOther.trim());

  // Weightcut (ohne Kampfdatum gibt es keinen)
  if (WEIGHTCUT_AVAILABLE && !noFight && draft.weightCutWanted === null) errors.weightCutWanted = t('Bitte Ja oder Nein wählen.');

  // Trainingsstand
  if (!draft.experience) errors.experience = t('Bitte deinen Erfahrungsstand wählen.');
  let comeback: Comeback | null = null;
  if (draft.comebackWanted) {
    if (!draft.comebackReason) errors.comebackReason = t('Bitte einen Grund wählen.');
    if (!draft.comebackPause) errors.comebackPause = t('Bitte die Dauer der Pause wählen.');
    const note = draft.comebackNote ?? '';
    if (charCount(note.trim()) > L.note) errors.comebackNote = t('Bitte höchstens {0} Zeichen (jetzt {1}).', L.note, charCount(note.trim()));
    const needsClearance = draft.comebackReason === 'verletzung' || draft.comebackReason === 'krankheit';
    if (needsClearance && (draft.comebackClearance === null || draft.comebackClearance === undefined)) {
      errors.comebackClearance = t('Bitte Ja oder Nein wählen.');
    }
    if (draft.comebackReason && draft.comebackPause) {
      comeback = {
        reason: draft.comebackReason,
        pause: draft.comebackPause,
        note: sanitizeFreeText(note, L.note),
        clearance: needsClearance ? (draft.comebackClearance ?? null) : null,
      };
    }
  }

  // Eigenes Kampfformat (freiwillig): beide Felder leer = Standard laut Regelwerk.
  const roundsText = (draft.fightRounds ?? '').trim();
  const minutesText = (draft.roundMinutes ?? '').trim();
  let fightFormat: FighterProfile['fightFormat'] = null;
  if (roundsText || minutesText) {
    if (!roundsText) errors.fightRounds = t('Bitte auch die Anzahl der Runden eintragen – oder beide Felder leer lassen.');
    if (!minutesText) errors.roundMinutes = t('Bitte auch die Minuten pro Runde eintragen – oder beide Felder leer lassen.');
    const rounds = roundsText ? checkRange(errors, 'fightRounds', roundsText, L.fightRounds.min, L.fightRounds.max, t('die Runden'), t('Runden')) : null;
    if (rounds !== null && !Number.isInteger(rounds)) errors.fightRounds = t('Bitte die Runden als ganze Zahl eingeben.');
    const roundMin = minutesText ? checkRange(errors, 'roundMinutes', minutesText, L.roundMinutes.min, L.roundMinutes.max, t('die Minuten'), t('Minuten')) : null;
    if (roundMin !== null && Math.round(roundMin * 2) !== roundMin * 2) errors.roundMinutes = t('Bitte in halben Minuten eingeben, z. B. 3 oder 1,5.');
    if (rounds !== null && roundMin !== null && !errors.fightRounds && !errors.roundMinutes) fightFormat = { rounds, roundMin };
  }

  // Wünsche
  const wishes = draft.wishes ?? '';
  if (charCount(wishes.trim()) > L.wishes) errors.wishes = t('Bitte höchstens {0} Zeichen (jetzt {1}).', L.wishes, charCount(wishes.trim()));

  if (Object.keys(errors).length > 0) return { profile: null, errors };

  return {
    errors,
    profile: {
      sport,
      fightDate,
      fightTime,
      currentWeightKg: currentWeightKg!,
      targetWeightKg,
      heightCm: heightCm!,
      bodyFatPercent,
      age: age!,
      sex: draft.sex as FighterProfile['sex'],
      weighInHoursBeforeFight: weighInHours,
      ...(weighInDay !== null ? { weighInDaysBeforeFight: weighInDay } : {}),
      trainingSessions,
      equipment,
      injuries: draft.injuries.trim(),
      nutrition: {
        wanted: draft.nutritionWanted!,
        diet: draft.nutritionWanted ? (draft.diet as FighterProfile['nutrition']['diet']) : null,
        dietCustom: draft.nutritionWanted && draft.diet === 'andere' ? (draft.dietOther ?? '').trim() : '',
        intolerances: draft.nutritionWanted ? intolerances : [],
        dislikes: draft.nutritionWanted ? draft.dislikes.trim() : '',
        shoppingList: draft.nutritionWanted ? draft.shoppingList === true : false,
        mealsPerDay: draft.nutritionWanted ? validMeals(Number(draft.mealsPerDay)) : MEALS.default,
      },
      weightCutWanted: WEIGHTCUT_AVAILABLE && !noFight && draft.weightCutWanted === true,
      experience: draft.experience as NonNullable<FighterProfile['experience']>,
      comeback,
      cutSupervised: WEIGHTCUT_AVAILABLE && draft.experience === 'anfaenger' && !noFight && draft.weightCutWanted === true ? draft.cutSupervised === true : false,
      wishes: sanitizeFreeText(wishes, L.wishes),
      fightFormat,
      availability,
    },
  };
}

/**
 * Änderung im Formular übernehmen – mit abhängigen Feldern, damit keine versteckten Werte übrig bleiben:
 * - Ernährungsplan „Nein“ → Einkaufszettel „Nein“
 * - „Ich habe noch kein Kampfdatum“ → Kampfdatum, Wiegezeit, Weightcut leeren
 * - Wiedereinstieg abgehakt → Grund, Dauer, Text, Freigabe leeren
 * - Freigabe nur bei Verletzung/Krankheit
 * - „mit Betreuung“ nur bei Anfängern mit Weightcut
 */
export function applyDraftPatch(draft: ProfileDraft, patch: Partial<ProfileDraft>): ProfileDraft {
  const next = { ...draft, ...patch };
  if (next.nutritionWanted !== true) next.shoppingList = false;
  if (next.noFightDate) {
    next.fightDate = '';
    next.fightTime = '';
    next.weighInHours = '';
    next.weighInDay = '';
    next.weightCutWanted = null;
  }
  if (!next.comebackWanted) {
    next.comebackReason = '';
    next.comebackPause = '';
    next.comebackNote = '';
    next.comebackClearance = null;
  }
  if (next.comebackReason === 'sonstiges') next.comebackClearance = null;
  if (next.experience !== 'anfaenger' || next.weightCutWanted !== true) next.cutSupervised = false;
  return next;
}

/** Welche Zusatzfelder sind sichtbar? (eine Stelle für Formular und Tests) */
export const visibleFields = (draft: ProfileDraft) => ({
  shoppingList: draft.nutritionWanted === true,
  fightFields: !draft.noFightDate,
  weightCut: WEIGHTCUT_AVAILABLE && !draft.noFightDate,
  comebackFields: draft.comebackWanted === true,
  comebackClearance: draft.comebackWanted === true && (draft.comebackReason === 'verletzung' || draft.comebackReason === 'krankheit'),
  cutSupervised: WEIGHTCUT_AVAILABLE && draft.experience === 'anfaenger' && !draft.noFightDate && draft.weightCutWanted === true,
});

const fmtNum = decimal;

/** Gespeichertes Profil → ausgefülltes Formular („Meine Daten bearbeiten“). */
export function profileToDraft(p: FighterProfile): ProfileDraft {
  // Alte selbst eingetragene Sportart → leer lassen, damit neu aus der Liste gewählt wird.
  const knownEquipment = p.equipment.filter((e) => EQUIPMENT_SET.has(e));
  const otherEquipment = p.equipment.filter((e) => !EQUIPMENT_SET.has(e));
  const knownIntol = p.nutrition.intolerances.filter((e) => INTOLERANCE_SET.has(e));
  const otherIntol = p.nutrition.intolerances.filter((e) => !INTOLERANCE_SET.has(e));
  return {
    sport: isKnownSport(p.sport) ? p.sport : '',
    noFightDate: p.fightDate === null,
    fightDate: p.fightDate ? formatGermanDate(p.fightDate) : '',
    fightTime: p.fightTime ?? '',
    currentWeight: fmtNum(p.currentWeightKg),
    targetWeight: p.targetWeightKg === null ? '' : fmtNum(p.targetWeightKg),
    height: fmtNum(p.heightCm),
    bodyFat: p.bodyFatPercent == null ? '' : fmtNum(p.bodyFatPercent),
    age: String(p.age),
    sex: p.sex,
    weighInHours: p.weighInHoursBeforeFight === null ? '' : fmtNum(p.weighInHoursBeforeFight),
    weighInDay: p.weighInDaysBeforeFight == null ? '' : String(p.weighInDaysBeforeFight),
    fightRounds: p.fightFormat ? String(p.fightFormat.rounds) : '',
    roundMinutes: p.fightFormat ? fmtNum(p.fightFormat.roundMin) : '',
    sessions: p.trainingSessions.map((s) => ({
      id: s.id,
      day: s.day,
      startTime: s.startTime,
      durationMin: String(s.durationMin),
      intensity: s.intensity,
      type: s.type,
    })),
    equipment: knownEquipment,
    equipmentOther: otherEquipment.join(', '),
    injuries: p.injuries,
    nutritionWanted: p.nutrition.wanted,
    diet: p.nutrition.diet ?? '',
    dietOther: p.nutrition.dietCustom,
    intolerances: knownIntol,
    intolerancesOther: otherIntol.join(', '),
    dislikes: p.nutrition.dislikes,
    shoppingList: p.nutrition.shoppingList ?? false,
    mealsPerDay: String(p.nutrition.mealsPerDay ?? MEALS.default),
    weightCutWanted: p.fightDate === null ? null : p.weightCutWanted,
    experience: p.experience ?? 'fortgeschritten',
    comebackWanted: !!p.comeback,
    comebackReason: p.comeback?.reason ?? '',
    comebackPause: p.comeback?.pause ?? '',
    comebackNote: p.comeback?.note ?? '',
    comebackClearance: p.comeback?.clearance ?? null,
    cutSupervised: p.cutSupervised ?? false,
    wishes: p.wishes ?? '',
    availabilityOn: !!p.availability,
    availability: availabilityToDraft(p.availability ?? null),
  };
}

/**
 * Ehrlicher Hinweis direkt im Formular: Wie viele Zusatzeinheiten passen in die angegebenen Zeiten?
 * Nutzt nur die schon gültigen Einheiten und Fenster.
 */
export function draftAvailabilityHint(draft: ProfileDraft): string | null {
  const availability = validateAvailability(draft, {});
  if (!availability) return null;
  const trainingSessions: TrainingSession[] = draft.sessions.flatMap((s) => {
    const start = normTime(s.startTime);
    const dur = parseNumber(s.durationMin);
    return s.day && start && dur ? [{ id: s.id, day: s.day, startTime: start, durationMin: dur, intensity: s.intensity ?? 5, type: '' }] : [];
  });
  const recommended = Math.max(...Object.values(TRAINING.phaseLimits).map((l) => l.maxExtraSessionsPerWeek));
  return availabilityHint({ trainingSessions, availability } as FighterProfile, recommended);
}

/** Zeitfenster aus dem Formular prüfen. Nicht angehakt → null (= keine Angabe). */
function validateAvailability(draft: ProfileDraft, errors: Record<string, string>): Availability | null {
  if (!draft.availabilityOn) return null;
  const src = draft.availability ?? emptyAvailabilityDraft();
  const out = {} as Availability;
  for (const { value: day, label } of WEEKDAYS) {
    const list: TimeWindow[] = [];
    for (const w of src[day] ?? []) {
      const key = `availability.${day}.${w.id}`;
      const start = normTime(w.start);
      const end = normTime(w.end);
      if (!start || !end) {
        errors[key] = t('Bitte Beginn und Ende wählen.');
        continue;
      }
      if (toMin(end) - toMin(start) < TRAINING.minWindowMin) {
        errors[key] = t('Das Ende muss mindestens {0} Minuten nach dem Beginn liegen.', TRAINING.minWindowMin);
        continue;
      }
      if (list.some((x) => toMin(start) < toMin(x.end) && toMin(x.start) < toMin(end))) {
        errors[key] = t('Überschneidet sich mit einem anderen Zeitfenster am {0}.', t(label));
        continue;
      }
      list.push({ start, end });
    }
    if (list.length > TRAINING.maxWindowsPerDay) errors.availability = t('Höchstens {0} Zeitfenster pro Tag.', TRAINING.maxWindowsPerDay);
    out[day] = list.sort((a, b) => a.start.localeCompare(b.start));
  }
  return out;
}

const normTime = (text: string): string | null => {
  if (!isValidTime(text)) return null;
  const [h, m] = text.trim().split(':');
  return `${h.padStart(2, '0')}:${m}`;
};

function availabilityToDraft(a: Availability | null): Record<Weekday, WindowDraft[]> {
  const out = emptyAvailabilityDraft();
  if (!a) return out;
  for (const { value } of WEEKDAYS) out[value] = (a[value] ?? []).map((w) => ({ id: newId(), start: w.start, end: w.end }));
  return out;
}
