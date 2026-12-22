// Testversion ohne Weightcut: Egal, was gespeichert ist oder geschickt wird, es entsteht nie ein Cut.
import { weightcutAvailable } from '@/config/release';
import { calcPlanBasis } from '@/lib/calc/plan-basis';
import { demoProfile } from '@/lib/demo';
import { migrateProfile } from '@/lib/migrate';
import { fightWeek } from '@/lib/nutrition/fight-week';
import { FighterProfileSchema } from '@/lib/profile-schema';
import { validateDraft, visibleFields } from '@/lib/profile-validation';
import type { FighterProfile } from '@/types/profile';

jest.mock('@/config/release', () => ({ ...jest.requireActual('@/config/release'), WEIGHTCUT_AVAILABLE: false }));

const TODAY = new Date(2027, 0, 1, 12);
const { profile, draft } = demoProfile(TODAY);
const wanted: FighterProfile = { ...profile, weightCutWanted: true, cutSupervised: true };

it('Schalter: veröffentlicht aus, außer ausdrücklich freigegeben', () => {
  for (const env of ['production', undefined, '']) {
    for (const setting of [undefined, '', '0', 'true', 'nein']) expect(weightcutAvailable(setting, env)).toBe(false);
    expect(weightcutAvailable('1', env)).toBe(true);
  }
  expect(weightcutAvailable(undefined, 'development')).toBe(true);
  expect(weightcutAvailable('0', 'development')).toBe(false);
});

it('Formular: keine Frage, kein Pflichtfeld, alte Antwort „Ja“ zählt nicht', () => {
  for (const weightCutWanted of [null, true, false]) {
    for (const experience of ['anfaenger', 'wettkampf'] as const) {
      const d = { ...draft, weightCutWanted, experience, cutSupervised: true };
      expect(visibleFields(d)).toMatchObject({ weightCut: false, cutSupervised: false });
      const result = validateDraft(d, TODAY);
      expect(result.errors).toEqual({});
      expect(result.profile).toMatchObject({ weightCutWanted: false, cutSupervised: false });
    }
  }
});

it('Gespeicherte Daten und Anfragen an den Server verlieren den Weightcut', () => {
  expect(migrateProfile(wanted)?.weightCutWanted).toBe(false);
  expect(FighterProfileSchema.parse(wanted).weightCutWanted).toBe(false);
});

it('Berechnung: nie ein Cut und kein Rat, ihn einzuschalten – auch in der Kampfwoche', () => {
  const fight = Date.parse(`${profile.fightDate}T12:00:00`);
  for (const targetWeightKg of [profile.currentWeightKg, ...[1, 2, 3, 4, 5, 7, 10].map((x) => profile.currentWeightKg - x)]) {
    for (const days of [80, 40, 20, 12, 8, 6, 4, 3, 2]) {
      const today = new Date(fight - days * 86400000);
      for (const experience of ['anfaenger', 'fortgeschritten', 'wettkampf'] as const) {
        const p = { ...wanted, targetWeightKg, experience };
        const basis = calcPlanBasis(p, today);
        expect(basis.weight.cutKg).toBe(0);
        expect(basis.weight.cutStages).toBeNull();
        expect(basis.weight.dehydrationPercent).toBe(0);
        expect(basis.recommendations.join(' ')).not.toMatch(/Cut|Weightcut/);
        const iso = today.toISOString().slice(0, 10);
        const kg = p.currentWeightKg;
        const state = fightWeek(p, iso, null, { startIso: iso, startKg: kg, avgKg: kg, adjustKcal: 0, fightWeek: { iso, kg }, latest: { iso, kg }, cutHealthOk: true });
        expect(['fragen', 'zu-schwer', 'kein-cut']).not.toContain(state.kind);
        if (state.kind === 'ok') expect(state.week.days.every((d) => d.fight?.cut === null && !d.fight.drinkLess && d.fight.carbs === 'normal')).toBe(true);
        if (state.kind === 'wiegen') expect(state.refuel.kind).not.toBe('plan');
      }
    }
  }
});
