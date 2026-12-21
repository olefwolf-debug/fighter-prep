import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { cutStages } from '@/lib/calc/cut-stages';
import { calcPlanBasis } from '@/lib/calc/plan-basis';
import { acutePercents, calcWeightLossLimit, classifyLoss, daysNeeded, type LimitInput } from '@/lib/calc/weight-limit';
import { PERSONAS } from '../../../../tests/fixtures/personas';

describe('Stufen des Cuts: mildeste zuerst', () => {
  it.each([
    // Cut %, Stunden, Tage → Stufe, Kohlenhydrate, Wasser %
    [0, 24, 30, 0, 'normal', 0],
    [0.5, 24, 30, 1, 'normal', 0],
    [1.5, 24, 30, 2, 'moderat', 0],
    [1.6, 24, 30, 2, 'moderat', 0],
    [2.6, 24, 30, 3, 'streng', 0],
    [3.4, 24, 30, 4, 'streng', 0.8],
    [5.5, 24, 30, 5, 'streng', 2.9],
    [2.5, 23, 30, 4, 'moderat', 0.9],
    [4.5, 12, 30, 5, 'moderat', 2.9],
    [3.5, 4, 30, 5, 'moderat', 1.9],
    [1.5, 3.9, 30, 4, 'normal', 0.9],
  ])('%p %% bei %p h, %p Tage → Stufe %p, KH %s, Wasser %p %%', (cut, h, d, stage, carbs, water) => {
    const s = cutStages(cut, h, d);
    expect(s.highest).toBe(stage);
    expect(s.carbs).toBe(carbs);
    expect(s.waterPercent).toBeCloseTo(water, 6);
  });

  it('jeder erlaubte Cut hält die Wassergrenze ein, die Teile ergeben das Ganze', () => {
    // Einfache Prüfungen statt expect(): über 100.000 Fälle, sonst dauert der Test Minuten.
    const bad: string[] = [];
    for (let h = 0; h <= 48; h += 0.5)
      for (let d = 0; d <= 10; d++) {
        const p = acutePercents(h, d);
        const check = (ok: boolean, what: string) => {
          if (!ok) bad.push(`${what} (${h} h, ${d} Tage)`);
        };
        check(p.voluntary <= p.recommended + 1e-9 && p.recommended <= p.max + 1e-9, 'Reihenfolge');
        for (let f = 0; f <= 1; f += 0.05) {
          const s = cutStages(p.max * f, h, d);
          check(s.waterPercent <= p.dehydration + 1e-6, 'Wassergrenze');
          check(Math.abs(s.gutPercent + s.carbsPercent + s.waterPercent - p.max * f) < 1e-6, 'Summe');
          check(h >= WL.cutSteps.carbsStrictMinHours || s.carbs !== 'streng', 'Stufe 3 zu früh');
          check(h >= WL.cutSteps.carbsModerateMinHours || s.carbs === 'normal', 'Stufe 2 zu früh');
        }
        check(cutStages(p.recommended, h, d).waterPercent < 1e-6, 'empfohlen ohne Wasser');
      }
    expect(bad).toEqual([]);
  });

  it('mehr Tage oder mehr Erholung machen die Grenze nie kleiner', () => {
    for (const h of [0, 2, 4, 12, 24, 36])
      for (let d = 1; d <= 10; d++) expect(acutePercents(h, d).max).toBeGreaterThanOrEqual(acutePercents(h, d - 1).max - 1e-9);
  });
});

describe('Testpersonen mit den neuen Grenzen', () => {
  const today = new Date('2026-12-21T12:00:00');
  it.each(PERSONAS.map((p) => [p.id, p] as const))('%s: Cut bleibt in den Grenzen', (_id, p) => {
    const profile = p.build('2026-12-21');
    const b = calcPlanBasis(profile, today);
    expect(b.weight.cutPercent).toBeLessThanOrEqual(5.5);
    expect(b.weight.dehydrationPercent).toBeLessThanOrEqual(b.limit.acute.dehydrationMaxPercent + 1e-6);
  });
});

describe('Suche nach dem nötigen Vorlauf', () => {
  it('Halbieren findet denselben Tag wie das Durchprobieren', () => {
    const input = (o: Partial<LimitInput>): LimitInput => ({ sex: 'male', age: 30, heightCm: 180, weightKg: 80, bodyFatPercent: 15, daysToWeighIn: 1, recoveryHours: 24, trainingSessions: [], ...o });
    for (const o of [{}, { recoveryHours: 2 }, { sex: 'female' as const, weightKg: 62, heightCm: 168, bodyFatPercent: 24 }, { bodyFatPercent: null }])
      for (const loss of [0.5, 2, 4, 6])
        for (const cut of [true, false]) {
          const inp = input(o);
          let slow: number | null = null;
          for (let d = inp.daysToWeighIn; d <= 250 && slow === null; d++) if (classifyLoss(calcWeightLossLimit({ ...inp, daysToWeighIn: d }), loss, cut) !== 'over') slow = d;
          const fast = daysNeeded(inp, loss, cut);
          expect(fast !== null && fast <= 250 ? fast : null).toBe(slow);
        }
  });
  it('empfohlene Grenze wird mit mehr Tagen nie kleiner', () => {
    let last = -1;
    for (let d = 0; d <= 250; d++) {
      const l = calcWeightLossLimit({ sex: 'male', age: 30, heightCm: 180, weightKg: 80, bodyFatPercent: 15, daysToWeighIn: d, recoveryHours: 24, trainingSessions: [] });
      expect(l.total.recommendedKg).toBeGreaterThanOrEqual(last - 1e-9);
      last = l.total.recommendedKg;
    }
  });
});
