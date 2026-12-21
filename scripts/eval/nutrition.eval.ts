// Bereitet einen echten KI-Ernährungsplan vor (keine Kosten): schreibt die Anfrage für /api/nutrition-plan
// und die Namen der Lebensmittel in eine Datei. Den Aufruf selbst macht scripts/eval-plans.mjs --ernaehrung
// über den laufenden Expo-Server (in Jest funktioniert fetch nicht, weil React Native es ersetzt).

import { writeFileSync } from 'node:fs';

import { FOODS } from '@/data/foods';
import { fightWeek } from '@/lib/nutrition/fight-week';
import { DAY_TYPE_LABEL } from '@/lib/nutrition/day-targets';
import { localIsoDate } from '@/lib/calendar';
import type { FighterProfile } from '@/types/profile';
import { PERSONAS } from '../../tests/fixtures/personas';

const out = process.env.EVAL_NUTRITION_OUT;
const run = out ? it : it.skip;

run('Anfrage für den echten Ernährungsplan vorbereiten', () => {
  const today = localIsoDate(new Date());
  const id = [process.env.EVAL_ONLY || 'mma-profi-8w', process.env.EVAL_DIET, process.env.EVAL_INTOLERANCES, process.env.EVAL_MEALS && `${process.env.EVAL_MEALS}-mahlzeiten`].filter(Boolean).join('-').toLowerCase();
  const personaId = process.env.EVAL_ONLY || 'mma-profi-8w';
  const base = PERSONAS.find((p) => p.id === personaId)!.build(today);
  const profile: FighterProfile = {
    ...base,
    nutrition: {
      ...base.nutrition,
      wanted: true,
      shoppingList: true,
      diet: (process.env.EVAL_DIET as FighterProfile['nutrition']['diet']) || base.nutrition.diet || 'omnivor',
      intolerances: process.env.EVAL_INTOLERANCES ? process.env.EVAL_INTOLERANCES.split(',') : base.nutrition.intolerances,
      mealsPerDay: Number(process.env.EVAL_MEALS) || base.nutrition.mealsPerDay || 4,
    },
  };
  // Kampfwoche: Sie beginnt heute (Wiegen in 7 Tagen, Kampf am Tag danach). Gewicht = Tagebuch von heute.
  const fw = process.env.EVAL_FIGHTWEEK as 'mann' | 'frau' | undefined;
  let progress;
  if (fw) {
    const f = fw === 'frau';
    const fight = new Date(`${today}T12:00:00`);
    fight.setDate(fight.getDate() + 8);
    const kg = f ? 60 : 78.5;
    Object.assign(profile, {
      sport: 'MMA', sex: f ? 'female' : 'male', age: f ? 27 : 30, heightCm: f ? 167 : 180, bodyFatPercent: f ? 22 : 15,
      currentWeightKg: f ? 61 : 80, targetWeightKg: f ? 58.5 : 75, fightDate: localIsoDate(fight), weighInHoursBeforeFight: f ? 12 : 24, weighInDaysBeforeFight: 1,
      weightCutWanted: true, experience: 'wettkampf', comeback: null, cutSupervised: false, injuries: '', wishes: '',
    });
    profile.nutrition = { ...profile.nutrition, diet: f ? 'vegetarisch' : 'omnivor', intolerances: [], dislikes: '' };
    progress = { startIso: today, startKg: kg, avgKg: null, adjustKcal: 0, fightWeek: { iso: today, kg }, cutHealthOk: true };
    const state = fightWeek(profile, today, null, progress);
    if (state.kind !== 'ok') throw new Error(state.kind);
    writeFileSync(`${out!}.info.json`, JSON.stringify({ weight: state.basis.weight, limit: state.basis.limit.acute, energy: state.basis.energy, floor: state.basis.targets!.kcalFloor, warnings: state.week.warnings }));
  }
  writeFileSync(
    out!,
    JSON.stringify({
      id: fw ? `kampfwoche-${fw}` : id,
      today,
      body: { profile, today, deviceId: 'evaltestlauf01', ...(progress ? { progress } : {}) },
      names: Object.fromEntries(FOODS.map((f) => [f.id, f.name])),
      micros: Object.fromEntries(FOODS.map((f) => [f.id, [f.pro100g.calcium_mg ?? 0, f.pro100g.eisen_mg ?? 0, f.pro100g.natrium_mg ?? 0]])),
      dayTypes: DAY_TYPE_LABEL,
    }),
  );
});
