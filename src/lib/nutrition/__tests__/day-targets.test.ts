import { WEIGHT_LOSS } from '@/config/weight-loss-config';
import { sessionKcal } from '@/lib/calc/energy';
import { calcPlanBasis, calcPlanBasisNoFight } from '@/lib/calc/plan-basis';
import { extraSessionsOn, nutritionWeek } from '@/lib/nutrition/day-targets';
import { calcPhases } from '@/lib/training/phases';
import type { DisplayPlan } from '@/lib/training/plan-schema';
import { PERSONAS, addDays } from '../../../../tests/fixtures/personas';

const TODAY = '2026-12-21';
const NOW = new Date('2026-12-21T10:00:00');
const persona = (id: string) => PERSONAS.find((p) => p.id === id)!.build(TODAY);
const withNutrition = <T extends { nutrition: object }>(p: T, mealsPerDay = 4) => ({
  ...p,
  nutrition: { ...p.nutrition, wanted: true, diet: 'omnivor' as const, mealsPerDay },
});

describe('Ernährungsziele je Wochentag', () => {
  const profile = withNutrition(persona('mma-profi-8w'));
  const basis = calcPlanBasis(profile, NOW);
  const week = nutritionWeek(profile, basis)!;

  it('7 Tage, Tagesart passt zum Vereinstraining', () => {
    expect(week.days).toHaveLength(7);
    for (const d of week.days) {
      const sessions = profile.trainingSessions.filter((s) => s.day === d.day);
      if (!sessions.length) expect(d.type).toBe('ruhe');
      else if (sessions.some((s) => s.intensity >= 8)) expect(d.type).toBe('hart');
      else expect(d.type).toBe('training');
    }
  });

  it('Trainingstage bekommen mehr Energie als Ruhetage', () => {
    const rest = week.days.find((d) => d.type === 'ruhe')!;
    for (const d of week.days.filter((x) => x.type !== 'ruhe')) expect(d.targets.kcal).toBeGreaterThan(rest.targets.kcal);
  });

  it('nie unter der Untergrenze und Energieverfügbarkeit ≥ 30 kcal/kg Magermasse', () => {
    const ffm = basis.limit.fatFreeMassKg;
    for (const d of week.days) {
      expect(d.targets.kcal).toBeGreaterThanOrEqual(basis.targets!.kcalFloor);
      expect(d.targets.kcal - d.exerciseKcal).toBeGreaterThanOrEqual(Math.floor(WEIGHT_LOSS.minEnergyAvailabilityKcalPerKgFfm * ffm) - 1);
    }
  });

  it('Zusatzeinheiten aus dem Trainingsplan erhöhen den Bedarf an ihrem Tag', () => {
    const extra = [{ day: 'di' as const, durationMin: 45, intensity: 7 }];
    const more = nutritionWeek(profile, basis, extra)!;
    const before = week.days.find((d) => d.day === 'di')!;
    const after = more.days.find((d) => d.day === 'di')!;
    expect(after.exerciseKcal).toBe(before.exerciseKcal + sessionKcal(extra[0], profile.currentWeightKg));
    expect(after.targets.kcal).toBeGreaterThan(before.targets.kcal);
    expect(after.type).not.toBe('ruhe');
  });

  it('Eiweiß pro Mahlzeit höchstens ca. 0,55 g/kg', () => {
    expect(week.mealsPerDay).toBe(4);
    expect(week.proteinPerMealG / profile.currentWeightKg).toBeLessThanOrEqual(0.55);
  });

  it('mehr Mahlzeiten → weniger Eiweiß pro Mahlzeit', () => {
    const six = nutritionWeek(withNutrition(profile, 6), basis)!;
    expect(six.proteinPerMealG).toBeLessThan(week.proteinPerMealG);
  });

  it('ohne Kampfdatum: kein Defizit, Ziele = Bedarf', () => {
    const p = withNutrition(persona('boxen-anfaenger'));
    const b = calcPlanBasisNoFight(p, NOW);
    const w = nutritionWeek(p, b)!;
    expect(b.targets!.dailyDeficitKcal).toBe(0);
    const rest = w.days.find((d) => d.type === 'ruhe');
    if (rest) expect(rest.targets.kcal).toBe(Math.max(b.targets!.kcalFloor, b.energy.restDayTdee));
  });

  it('abgelehnte Planbasis → kein Ernährungsplan', () => {
    const b = calcPlanBasis(profile, NOW);
    expect(nutritionWeek(profile, { ...b, targets: null })).toBeNull();
  });
});

describe('Zusatzeinheiten der aktuellen Phase', () => {
  const profile = persona('boxen-amateur-6w');
  const phases = calcPhases(profile, TODAY);
  const plan = {
    phases: phases.map((ph) => ({ phase: ph.key, sessions: [{ day: 'di', durationMin: 40, intensity: 6 }] })),
  } as unknown as DisplayPlan;

  it('findet die Einheiten der Phase, in der das Datum liegt', () => {
    expect(extraSessionsOn(plan, phases, TODAY)).toEqual([{ day: 'di', durationMin: 40, intensity: 6, startTime: expect.any(String) }]);
  });
  it('kein Plan oder Datum außerhalb → keine Einheiten', () => {
    expect(extraSessionsOn(null, phases, TODAY)).toEqual([]);
    expect(extraSessionsOn(plan, phases, addDays(TODAY, 400))).toEqual([]);
  });
});
