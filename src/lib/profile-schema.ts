// Prüft ein Profil, das von außen (z. B. an den Server) geschickt wird.
// Gleiche Grenzen wie das Formular – der Server vertraut dem Handy nicht blind.

import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const shortText = z.string().max(300);

export const FighterProfileSchema = z.object({
  sport: z.string().min(1).max(60),
  fightDate: isoDate,
  currentWeightKg: z.number().min(35).max(200),
  targetWeightKg: z.number().min(35).max(200),
  heightCm: z.number().min(120).max(230),
  age: z.number().int().min(12).max(80),
  sex: z.enum(['male', 'female']),
  weighInHoursBeforeFight: z.number().min(0).max(72),
  trainingSessions: z
    .array(
      z.object({
        id: z.string().max(40),
        day: z.enum(['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so']),
        startTime: z.string().regex(/^\d{2}:\d{2}$/),
        durationMin: z.number().min(15).max(300),
        intensity: z.number().int().min(1).max(10),
        type: z.string().max(80),
      }),
    )
    .max(21),
  equipment: z.array(z.string().max(80)).max(20),
  injuries: shortText,
  nutrition: z.object({
    wanted: z.boolean(),
    diet: z.enum(['omnivor', 'vegetarisch', 'vegan', 'pescetarisch', 'halal', 'andere']).nullable(),
    dietCustom: z.string().max(80).default(''),
    intolerances: z.array(z.string().max(80)).max(20),
    dislikes: shortText,
  }),
  weightCutWanted: z.boolean(),
});

export const TrainingPlanRequestSchema = z.object({
  profile: FighterProfileSchema,
  today: isoDate,
});
