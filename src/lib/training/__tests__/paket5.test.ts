// Tests Paket 5: Testpersonen laufen automatisch durch (mit Mocks), Sport-Passung und Unterscheidbarkeit.

import { exerciseById } from '@/data/exercises';
import { TrainingPlanRequestSchema } from '@/lib/profile-schema';
import { SPORTS, type FighterProfile, type Sport } from '@/types/profile';
import { SPORT_PROFILES } from '@/config/sport-profiles';

import { PERSONAS, sameAthleteAllSports } from '../../../../tests/fixtures/personas';
import { examplePlan } from '../example-plan';
import { injuredRegions } from '../rules';
import { generateTrainingPlan, type CallModel } from '../generate';
import { calcPhases } from '../phases';
import { TrainingPlanSchema, type TrainingPlan } from '../plan-schema';
import { MAX_CROSS_STYLE_SIMILARITY, exerciseSimilarity, planExerciseList, planMetrics } from '../plan-metrics';
import { validatePlan } from '../validate-plan';

const TODAY = '2027-01-01';
const planFor = (p: FighterProfile) => examplePlan(p, calcPhases(p, TODAY));
const mockModel = (plan: TrainingPlan): CallModel => async () => ({
  plan,
  assistantContent: [{ type: 'text', text: JSON.stringify(plan) }],
  stopReason: 'end_turn',
});

describe('Testpersonen', () => {
  it('mindestens 2 pro Sportart, eindeutige IDs', () => {
    for (const sport of SPORTS) expect(PERSONAS.filter((p) => p.sport === sport).length).toBeGreaterThanOrEqual(2);
    expect(new Set(PERSONAS.map((p) => p.id)).size).toBe(PERSONAS.length);
    expect(PERSONAS.length).toBeGreaterThanOrEqual(14);
  });

  it.each(PERSONAS.map((p) => [p.id, p] as const))('%s ist eine gültige Anfrage', (_id, persona) => {
    const profile = persona.build(TODAY);
    expect(profile.sport).toBe(persona.sport);
    const r = TrainingPlanRequestSchema.safeParse({ profile, today: TODAY });
    if (!r.success) throw new Error(JSON.stringify(r.error.issues));
  });
});

describe('Alle Testpersonen laufen automatisch durch (Mock-KI)', () => {
  it.each(PERSONAS.map((p) => [p.id, p] as const))('%s: Plan besteht Schema und alle Prüfungen', async (_id, persona) => {
    const profile = persona.build(TODAY);
    const plan = planFor(profile);
    expect(TrainingPlanSchema.safeParse(plan).success).toBe(true);
    expect(validatePlan(plan, calcPhases(profile, TODAY), profile)).toEqual([]);
    expect(planExerciseList(plan).length).toBeGreaterThan(0);
    const out = await generateTrainingPlan(profile, TODAY, mockModel(plan));
    expect(out.plan).toEqual(plan);
  });

  it.each(PERSONAS.map((p) => [p.id, p] as const))('%s: Sicherheitsregeln der Person sind eingehalten', (_id, persona) => {
    const profile = persona.build(TODAY);
    const list = planExerciseList(planFor(profile));
    const regions = injuredRegions(profile);
    for (const e of list) {
      const ex = exerciseById(e.exercise_id)!;
      expect(ex.gegenanzeigen.filter((r) => regions.includes(r))).toEqual([]);
      if (profile.age < 18) {
        expect(ex.geeignet_jugendliche).toBe(true);
        expect(e.methode).not.toBe('maximalkraft_schwer');
      }
      if (profile.experience === 'anfaenger' || profile.comeback) expect(ex.schwierigkeit).toBeLessThan(3);
      if (SPORT_PROFILES[profile.sport as Sport].style === 'schlag') expect(ex.evidenz).not.toBe('griff');
    }
  });

  it('Personen mit Beschwerden haben wirklich erkannte Regionen', () => {
    expect(injuredRegions(PERSONAS.find((p) => p.id === 'judo-knie')!.build(TODAY))).toContain('knie');
    expect(injuredRegions(PERSONAS.find((p) => p.id === 'bjj-ellbogen')!.build(TODAY))).toContain('ellenbogen');
    expect(injuredRegions(PERSONAS.find((p) => p.id === 'kickboxen-schulter-comeback')!.build(TODAY))).toContain('schulter');
  });

  it('übliche Schreibweisen werden erkannt (Fund aus Paket 5: „Ellbogen“, „Hüftschmerzen“)', () => {
    const p = PERSONAS[0].build(TODAY);
    expect(injuredRegions({ ...p, injuries: 'Ellbogenschmerzen' })).toContain('ellenbogen');
    expect(injuredRegions({ ...p, injuries: 'Hüftschmerzen links' })).toContain('huefte');
  });
});

describe('Unterscheidbarkeit: gleiche Person, andere Sportart', () => {
  const athletes = sameAthleteAllSports(TODAY);
  const plans = Object.fromEntries(SPORTS.map((s) => [s, planFor(athletes[s])])) as Record<Sport, TrainingPlan>;
  const strikers = SPORTS.filter((s) => SPORT_PROFILES[s].style === 'schlag');
  const grapplers = SPORTS.filter((s) => SPORT_PROFILES[s].style === 'grappling');

  it('jeder Plan ist für seine Sportart gültig', () => {
    for (const s of SPORTS) expect(validatePlan(plans[s], calcPhases(athletes[s], TODAY), athletes[s])).toEqual([]);
  });

  it.each(strikers.flatMap((a) => grapplers.map((b) => [a, b] as const)))('%s vs. %s: Pläne sind klar verschieden', (a, b) => {
    expect(exerciseSimilarity(plans[a], plans[b])).toBeLessThanOrEqual(MAX_CROSS_STYLE_SIMILARITY);
    const ma = planMetrics(plans[a]);
    const mb = planMetrics(plans[b]);
    expect(mb.grapplingShare).toBeGreaterThan(ma.grapplingShare);
    expect(ma.strikingShare).toBeGreaterThan(mb.strikingShare);
  });

  it.each(strikers.flatMap((a) => grapplers.flatMap((b) => [[a, b] as const, [b, a] as const])))(
    'Plan für %s wird für %s abgelehnt (Sport-Passung)',
    (from, to) => {
      expect(validatePlan(plans[from], calcPhases(athletes[to], TODAY), athletes[to]).length).toBeGreaterThan(0);
    },
  );
});
