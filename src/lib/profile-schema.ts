// Prüft ein Profil, das von außen (z. B. an den Server) geschickt wird.
// Gleiche Grenzen wie das Formular – der Server vertraut dem Handy nicht blind.

import { z } from 'zod';

import { INPUT_LIMITS as L } from '@/config/input-limits';
import { WEIGHT_LOSS } from '@/config/weight-loss-config';
import { MAX_YEARS_AHEAD } from '@/lib/calendar';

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

export const FighterProfileSchema = z.object({
  sport: z.string().min(1).max(L.sport),
  fightDate: isoDate,
  currentWeightKg: z.number().min(35).max(200),
  targetWeightKg: z.number().min(35).max(200),
  heightCm: z.number().min(120).max(230),
  bodyFatPercent: z.number().min(WEIGHT_LOSS.bodyFatInputRange.min).max(WEIGHT_LOSS.bodyFatInputRange.max).nullable().optional(),
  age: z.number().int().min(12).max(80),
  sex: z.enum(['male', 'female']),
  weighInHoursBeforeFight: z.number().min(0).max(72),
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
  }),
  weightCutWanted: z.boolean(),
});

const addYears = (iso: string, years: number) => `${Number(iso.slice(0, 4)) + years}${iso.slice(4)}`;

export const TrainingPlanRequestSchema = z
  .object({
    profile: FighterProfileSchema,
    today: isoDate,
  })
  // Kampftag wie im Formular: frühestens morgen, höchstens 2 Jahre voraus.
  .refine(({ profile, today }) => profile.fightDate > today && profile.fightDate <= addYears(today, MAX_YEARS_AHEAD), {
    message: 'Kampfdatum außerhalb des erlaubten Zeitraums',
    path: ['profile', 'fightDate'],
  });
