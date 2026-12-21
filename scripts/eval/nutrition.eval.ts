// Bereitet einen echten KI-Ernährungsplan vor (keine Kosten): schreibt die Anfrage für /api/nutrition-plan
// und die Namen der Lebensmittel in eine Datei. Den Aufruf selbst macht scripts/eval-plans.mjs --ernaehrung
// über den laufenden Expo-Server (in Jest funktioniert fetch nicht, weil React Native es ersetzt).

import { writeFileSync } from 'node:fs';

import { FOODS } from '@/data/foods';
import { DAY_TYPE_LABEL } from '@/lib/nutrition/day-targets';
import { localIsoDate } from '@/lib/calendar';
import type { FighterProfile } from '@/types/profile';
import { PERSONAS } from '../../tests/fixtures/personas';

const out = process.env.EVAL_NUTRITION_OUT;
const run = out ? it : it.skip;

run('Anfrage für den echten Ernährungsplan vorbereiten', () => {
  const today = localIsoDate(new Date());
  const id = process.env.EVAL_ONLY || 'mma-profi-8w';
  const base = PERSONAS.find((p) => p.id === id)!.build(today);
  const profile: FighterProfile = {
    ...base,
    nutrition: { ...base.nutrition, wanted: true, diet: base.nutrition.diet ?? 'omnivor', mealsPerDay: base.nutrition.mealsPerDay ?? 4 },
  };
  writeFileSync(
    out!,
    JSON.stringify({
      id,
      today,
      body: { profile, today, deviceId: 'evaltestlauf01' },
      names: Object.fromEntries(FOODS.map((f) => [f.id, f.name])),
      dayTypes: DAY_TYPE_LABEL,
    }),
  );
});
