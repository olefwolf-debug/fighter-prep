// Prüft ein Profil, das von außen (z. B. an den Server) geschickt wird.
// Gleiche Grenzen wie das Formular – der Server vertraut dem Handy nicht blind.

import { z } from 'zod';

import { DIARY } from '@/config/diary-config';
import { INPUT_LIMITS as L } from '@/config/input-limits';
import { MIN_AGE, WEIGHTCUT_AVAILABLE } from '@/config/release';
import { MEALS } from '@/config/safety-config';
import { TRAINING } from '@/config/training-config';
import { WEIGHT_LOSS } from '@/config/weight-loss-config';
import { MAX_YEARS_AHEAD } from '@/lib/calendar';
import { sanitizeFreeText } from '@/lib/free-text';
import { NutritionFeedbackSchema } from '@/lib/nutrition/feedback';
import { toMin } from '@/lib/training/availability';
import { PlanFeedbackSchema } from '@/lib/training/feedback';
import { SPORTS } from '@/types/profile';

/** Echtes Kalenderdatum JJJJ-MM-TT (kein 31.02., Jahr 2000–2100). */
const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    return y >= 2000 && y <= 2100 && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  }, 'Kein gültiges Datum');
/** Uhrzeit HH:MM zwischen 00:00 und 23:59. */
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const longText = z.string().max(L.long);
const shortText = z.string().max(L.short);
/** Freitext, der auf dem Server zusätzlich bereinigt und hart gekürzt wird (Schutz gegen Manipulation). */
const cleanText = (max: number) => z.preprocess((v) => sanitizeFreeText(v, max), z.string().max(max));
const DAY_KEYS = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'] as const;
/** Freies Zeitfenster: Ende nach Beginn, mindestens TRAINING.minWindowMin lang. */
const timeWindow = z
  .object({ start: time, end: time })
  .refine((w) => toMin(w.end) - toMin(w.start) >= TRAINING.minWindowMin, 'Zeitfenster zu kurz oder Ende vor Beginn');

export const FighterProfileSchema = z.object({
  sport: z.enum(SPORTS),
  fightDate: isoDate.nullable(),
  fightTime: time.nullable().optional(),
  currentWeightKg: z.number().min(35).max(200),
  targetWeightKg: z.number().min(35).max(200).nullable(),
  heightCm: z.number().min(120).max(230),
  bodyFatPercent: z.number().min(WEIGHT_LOSS.bodyFatInputRange.min).max(WEIGHT_LOSS.bodyFatInputRange.max).nullable().optional(),
  age: z.number().int().min(MIN_AGE).max(80),
  sex: z.enum(['male', 'female']),
  weighInHoursBeforeFight: z.number().min(0).max(72).nullable(),
  weighInDaysBeforeFight: z.number().int().min(0).max(3).nullable().optional(),
  fightFormat: z
    .object({
      rounds: z.number().int().min(L.fightRounds.min).max(L.fightRounds.max),
      roundMin: z.number().min(L.roundMinutes.min).max(L.roundMinutes.max).multipleOf(0.5),
    })
    .nullable()
    .optional(),
  trainingSessions: z
    .array(
      z.object({
        id: z.string().max(40),
        day: z.enum(['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so']),
        startTime: time,
        durationMin: z.number().min(15).max(300),
        intensity: z.number().int().min(1).max(10),
        type: shortText,
      }),
    )
    .max(L.sessions),
  equipment: z.array(shortText).max(L.listItems),
  injuries: longText,
  nutrition: z.object({
    wanted: z.boolean(),
    diet: z.enum(['omnivor', 'vegetarisch', 'vegan', 'pescetarisch', 'halal', 'andere']).nullable(),
    dietCustom: shortText.default(''),
    intolerances: z.array(shortText).max(L.listItems),
    dislikes: longText,
    shoppingList: z.boolean().default(false),
    mealsPerDay: z.number().int().min(MEALS.min).max(MEALS.max).default(MEALS.default),
  }),
  // Ist der Weightcut nicht freigegeben, plant der Server ohne ihn – egal, was die App schickt.
  weightCutWanted: z.boolean().transform((wanted) => wanted && WEIGHTCUT_AVAILABLE),
  // Neu – ältere Apps schicken sie nicht mit → Standardwerte (wie migrate.ts).
  experience: z.enum(['anfaenger', 'fortgeschritten', 'wettkampf']).default('fortgeschritten'),
  comeback: z
    .object({
      reason: z.enum(['verletzung', 'krankheit', 'sonstiges']),
      pause: z.enum(['unter2w', '2bis4w', '1bis3m', '3bis6m', 'ueber6m']),
      note: cleanText(L.note),
      clearance: z.boolean().nullable(),
    })
    .nullable()
    .default(null),
  cutSupervised: z.boolean().default(false),
  wishes: cleanText(L.wishes).default(''),
  availability: z
    .object(Object.fromEntries(DAY_KEYS.map((d) => [d, z.array(timeWindow).max(TRAINING.maxWindowsPerDay)])) as Record<(typeof DAY_KEYS)[number], z.ZodArray<typeof timeWindow>>)
    .nullable()
    .default(null),
})
  // Ohne Kampfdatum: keine Wiegezeit und kein Weightcut. Mit Kampfdatum: Wiegezeit und Zielgewicht Pflicht.
  .refine(
    (p) =>
      p.fightDate === null
        ? p.weighInHoursBeforeFight === null && !p.weightCutWanted
        : p.weighInHoursBeforeFight !== null && p.targetWeightKg !== null,
    { message: 'Kampfdatum, Wiegezeit und Weightcut passen nicht zusammen', path: ['fightDate'] },
  );

const addYears = (iso: string, years: number) => `${Number(iso.slice(0, 4)) + years}${iso.slice(4)}`;

/** Sprache der Pläne. Fehlt die Angabe (ältere App), Deutsch. */
const LanguageSchema = z.enum(['de', 'en', 'es']).default('de');

export const TrainingPlanRequestSchema = z
  .object({
    profile: FighterProfileSchema,
    today: isoDate,
    language: LanguageSchema,
    /** Zufällige Kennung des Geräts – nur für das Tageslimit an neuen Plänen. */
    deviceId: z.string().regex(/^[a-z0-9]{8,40}$/).optional(),
    /** „Plan anpassen“: Rückmeldung und bisheriger Plan (optional). */
    feedback: PlanFeedbackSchema.nullable().optional(),
    previous: z.unknown().optional(),
  })
  // Kampftag wie im Formular: frühestens morgen, höchstens 2 Jahre voraus.
  .refine(({ profile, today }) => profile.fightDate === null || (profile.fightDate > today && profile.fightDate <= addYears(today, MAX_YEARS_AHEAD)), {
    message: 'Kampfdatum außerhalb des erlaubten Zeitraums',
    path: ['profile', 'fightDate'],
  });

const diaryKg = z.number().min(DIARY.minKg).max(DIARY.maxKg);
const WeightProgressSchema = z.object({
  startIso: isoDate,
  startKg: diaryKg,
  avgKg: diaryKg.nullable(),
  adjustKcal: z.number().int().min(-DIARY.maxLowerTotalKcal).max(DIARY.maxRaiseTotalKcal),
  fightWeek: z.object({ iso: isoDate, kg: diaryKg }).nullable().optional(),
  latest: z.object({ iso: isoDate, kg: diaryKg }).nullable().optional(),
  cutHealthOk: z.boolean().nullable().optional(),
});

/** Anfrage für den Ernährungsplan: wie beim Trainingsplan, dazu optional der aktuelle Trainingsplan (Verbrauch der Zusatzeinheiten). */
export const NutritionPlanRequestSchema = z
  .object({
    profile: FighterProfileSchema,
    today: isoDate,
    language: LanguageSchema,
    deviceId: z.string().regex(/^[a-z0-9]{8,40}$/).optional(),
    trainingPlan: z.unknown().optional(),
    /** „Ernährungsplan anpassen“: Rückmeldung und bisheriger Ernährungsplan (optional). */
    feedback: NutritionFeedbackSchema.nullable().optional(),
    previous: z.unknown().optional(),
    /** Werte aus dem Gewichts-Tagebuch (src/lib/weight/progress.ts). Grenzen gelten auch hier. */
    progress: WeightProgressSchema.nullable().optional(),
  })
  .refine(({ progress, today }) => !progress || progress.startIso <= today, {
    message: 'Start des Tagebuchs liegt in der Zukunft',
    path: ['progress', 'startIso'],
  })
  .refine(({ profile, today }) => profile.fightDate === null || (profile.fightDate > today && profile.fightDate <= addYears(today, MAX_YEARS_AHEAD)), {
    message: 'Kampfdatum außerhalb des erlaubten Zeitraums',
    path: ['profile', 'fightDate'],
  });
