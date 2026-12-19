import { demoProfile, demoTrainingPlan } from '@/lib/demo';
import { localIsoDate } from '@/lib/calendar';
import { validatePlan } from '@/lib/training/validate-plan';

describe('Vorschau-Testdaten', () => {
  it('Testperson ist gültig und der Kampf liegt 12 Wochen in der Zukunft', () => {
    const today = new Date(2027, 0, 1);
    const { profile } = demoProfile(today);
    expect(profile.fightDate).toBe('2027-03-26');
    expect(profile.nutrition.intolerances).toContain('Laktose');
  });

  it.each([0, 3, 40, 80, 83])('Beispielplan hält alle Regeln ein (%i Tage später)', (offset) => {
    const created = new Date(2027, 0, 1);
    const { profile } = demoProfile(created);
    const today = new Date(2027, 0, 1 + offset);
    const { plan, phases } = demoTrainingPlan(profile, localIsoDate(today));
    expect(validatePlan(plan, phases, profile)).toEqual([]);
  });
});
