import { SAFETY } from '@/config/safety-config';
import { calcPlanBasis, type PlanBasis } from '@/lib/calc/plan-basis';
import type { FighterProfile, TrainingSession } from '@/types/profile';

const TODAY = new Date(2027, 0, 1); // 01.01.2027

const sessions: TrainingSession[] = (['mo', 'mi', 'fr'] as const).map((day) => ({
  id: day,
  day,
  startTime: '18:00',
  durationMin: 90,
  intensity: 7,
  type: 'Sparring',
}));

function profile(overrides: Partial<FighterProfile> = {}): FighterProfile {
  return {
    sport: 'MMA',
    fightDate: '2027-04-02', // Wiegen 01.04. → 90 Tage
    currentWeightKg: 80,
    targetWeightKg: 76,
    heightCm: 180,
    age: 30,
    sex: 'male',
    weighInHoursBeforeFight: 24,
    trainingSessions: sessions,
    equipment: [],
    injuries: '',
    nutrition: { wanted: true, diet: 'omnivor', dietCustom: '', intolerances: [], dislikes: '' },
    weightCutWanted: true,
    ...overrides,
  };
}

const allText = (b: PlanBasis) => [...b.messages.map((m) => m.text), ...b.recommendations].join(' ');

describe('Termine', () => {
  it('Wiegen 24 Std. vorher = Vortag', () => {
    const b = calcPlanBasis(profile(), TODAY);
    expect(b.dates.weighIn).toBe('2027-04-01');
    expect(b.daysToWeighIn).toBe(90);
  });

  it('lehnt ab, wenn das Wiegen schon vorbei ist', () => {
    const b = calcPlanBasis(profile({ fightDate: '2027-01-02', weighInHoursBeforeFight: 36 }), TODAY);
    expect(b.status).toBe('rejected');
  });
});

describe('Realistisches Ziel (ohne Weightcut-Wunsch)', () => {
  const b = calcPlanBasis(profile({ weightCutWanted: false }), TODAY);

  it('4 kg in 13 Wochen: ok, nur über Ernährung', () => {
    expect(b.status).toBe('ok');
    expect(b.weight.waterCutKg).toBe(0);
    expect(b.weight.dietLossKg).toBe(4);
  });

  it('Kalorien = Verbrauch minus Defizit', () => {
    expect(b.targets).not.toBeNull();
    expect(b.targets!.dailyDeficitKcal).toBe(342); // 4 kg * 7700 / 90 Tage
    expect(b.targets!.restDay.kcal).toBe(b.energy.restDayTdee - 342);
    expect(b.targets!.trainingDay.kcal).toBe(b.energy.trainingDayTdee - 342);
  });

  it('Gewichtskurve startet heute beim aktuellen Gewicht, endet beim Wiegen am Ziel und fällt stetig', () => {
    const c = b.curve;
    expect(c[0]).toMatchObject({ date: '2027-01-01', weightKg: 80 });
    expect(c[c.length - 1]).toMatchObject({ date: '2027-04-01', weightKg: 76, label: 'Wiegen' });
    for (let i = 1; i < c.length; i++) expect(c[i].weightKg).toBeLessThanOrEqual(c[i - 1].weightKg);
  });
});

describe('Wasser-Cut', () => {
  // Wiegen am 11.02. → 41 Tage Vorlauf
  const short = { fightDate: '2027-02-12' };

  it('nutzt einen kleinen Wasser-Cut, wenn die Ernährung allein nicht reicht', () => {
    const b = calcPlanBasis(profile(short), TODAY);
    expect(b.status).toBe('warning'); // nahe an der Grenze
    expect(b.weight.waterCutKg).toBeGreaterThan(0);
    expect(b.weight.waterCutKg).toBeLessThanOrEqual(b.weight.maxWaterCutKg);
    expect(b.curve.some((p) => p.label === 'Beginn Wasser-Cut')).toBe(true);
  });

  it('max. 3 % des Zielgewichts bei Wiegen ≥ 24 Std. vorher', () => {
    const b = calcPlanBasis(profile(short), TODAY);
    expect(b.weight.maxWaterCutPercent).toBe(3);
    // 3 % von 76 kg = 2,28 kg → abgerundet 2,2 kg (Grenzen werden nie aufgerundet)
    expect(b.weight.maxWaterCutKg).toBe(2.2);
  });

  it('kein Wasser-Cut, wenn nicht gewünscht → abgelehnt, mit Hinweis auf Weightcut', () => {
    const b = calcPlanBasis(profile({ ...short, weightCutWanted: false }), TODAY);
    expect(b.status).toBe('rejected');
    expect(b.weight.maxWaterCutKg).toBe(0);
    expect(allText(b)).toContain('Wasser-Cut');
  });

  it('kein Wasser-Cut bei Wiegen am Kampftag', () => {
    const b = calcPlanBasis(profile({ ...short, weighInHoursBeforeFight: 2 }), TODAY);
    expect(b.weight.maxWaterCutKg).toBe(0);
    expect(b.status).toBe('rejected');
  });

  it('kein Wasser-Cut unter 18 – und langsamere Abnahme', () => {
    const minor = calcPlanBasis(profile({ ...short, age: 17 }), TODAY);
    const adult = calcPlanBasis(profile({ ...short, age: 30 }), TODAY);
    expect(minor.weight.maxWaterCutKg).toBe(0);
    expect(minor.weight.maxWeeklyLossKg).toBeLessThan(adult.weight.maxWeeklyLossKg);
    expect(minor.status).toBe('rejected');
  });

});

describe('Freiwilliger Weightcut (Ziel wäre auch ohne erreichbar)', () => {
  it('plant trotzdem einen Cut, wenn gewünscht – mit Hinweis', () => {
    const b = calcPlanBasis(profile({ weightCutWanted: true }), TODAY);
    expect(b.status).toBe('ok');
    expect(b.weight.waterCutVoluntary).toBe(true);
    expect(b.weight.waterCutKg).toBe(2.2); // max. 3 % von 76 kg, abgerundet
    expect(b.weight.dietLossKg).toBe(1.8); // Rest über die Ernährung
    expect(allText(b)).toContain('auch ohne Weightcut erreichbar');
    expect(allText(b)).toContain('Auffüllen');
  });

  it('ohne Wunsch kein Cut', () => {
    const b = calcPlanBasis(profile({ weightCutWanted: false }), TODAY);
    expect(b.weight.waterCutKg).toBe(0);
    expect(b.weight.waterCutVoluntary).toBe(false);
  });

  it('bei kleinem Abstand zum Ziel: alles über den Cut, keine Diät', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 79 }), TODAY);
    expect(b.weight.waterCutKg).toBe(1);
    expect(b.weight.dietLossKg).toBe(0);
    expect(b.targets!.dailyDeficitKcal).toBe(0);
  });

  it('nie mehr als die Sicherheitsgrenze erlaubt', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 79.5, currentWeightKg: 80 }), TODAY);
    expect(b.weight.waterCutKg).toBeLessThanOrEqual(b.weight.maxWaterCutKg);
  });

  it('unter 18 auch freiwillig kein Cut', () => {
    const b = calcPlanBasis(profile({ age: 17 }), TODAY);
    expect(b.weight.waterCutKg).toBe(0);
    expect(allText(b)).toContain('Unter 18');
  });

  it('bei Wiegen am Kampftag auch freiwillig kein Cut', () => {
    const b = calcPlanBasis(profile({ weighInHoursBeforeFight: 2 }), TODAY);
    expect(b.weight.waterCutKg).toBe(0);
  });

  it('Kurve zeigt den höheren Zwischenstand vor dem Cut', () => {
    const b = calcPlanBasis(profile(), TODAY);
    const start = b.curve.find((p) => p.label === 'Beginn Wasser-Cut');
    expect(start?.weightKg).toBe(78.2); // 76 + 2,2
  });
});

describe('Unrealistische Ziele', () => {
  it('10 kg in 2 Wochen: abgelehnt mit Empfehlungen', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 70, fightDate: '2027-01-16' }), TODAY);
    expect(b.status).toBe('rejected');
    expect(b.targets).toBeNull();
    expect(allText(b)).toContain('Gewichtsklasse');
    expect(allText(b)).toContain('Wochen');
  });

  it('Zielgewicht mit BMI unter 18,5: abgelehnt', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 58, currentWeightKg: 62 }), TODAY);
    expect(b.status).toBe('rejected');
    expect(allText(b)).toContain('BMI');
    expect(allText(b)).toContain('60 kg');
  });

  it('empfohlene Vorlaufzeit reicht tatsächlich aus', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 72, fightDate: '2027-02-12' }), TODAY);
    expect(b.status).toBe('rejected');
    const match = /frühestens um den (\d{2})\.(\d{2})\.(\d{4})/.exec(allText(b));
    expect(match).not.toBeNull();
    const [, d, m, y] = match!;
    const retry = calcPlanBasis(profile({ targetWeightKg: 72, fightDate: `${y}-${m}-${d}` }), TODAY);
    expect(retry.status).not.toBe('rejected');
  });
});

describe('Bereits am Ziel', () => {
  it('kein Defizit, Gewicht halten', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 82 }), TODAY);
    expect(b.mode).toBe('maintain');
    expect(b.status).toBe('ok');
    expect(b.targets!.dailyDeficitKcal).toBe(0);
  });
});

describe('Sicherheitsgrenzen werden nie überschritten', () => {
  const cases: Partial<FighterProfile>[] = [
    {},
    { fightDate: '2027-02-12' },
    { targetWeightKg: 74, fightDate: '2027-06-01' },
    { sex: 'female', currentWeightKg: 58, targetWeightKg: 56, heightCm: 163, age: 24, trainingSessions: [] },
    { sex: 'female', currentWeightKg: 64, targetWeightKg: 61, heightCm: 168, age: 19 },
    { currentWeightKg: 95, targetWeightKg: 90, heightCm: 188, age: 35, fightDate: '2027-05-01' },
    { age: 16, targetWeightKg: 78, weightCutWanted: true },
  ];

  it.each(cases.map((c, i) => [i, c] as const))('Fall %i', (_i, c) => {
    const p = profile(c);
    const b = calcPlanBasis(p, TODAY);
    if (b.status === 'rejected') return;
    const t = b.targets!;
    // Kalorien nie unter Grundumsatz bzw. Mindestwert
    expect(t.restDay.kcal).toBeGreaterThanOrEqual(t.kcalFloor);
    expect(t.trainingDay.kcal).toBeGreaterThanOrEqual(t.kcalFloor);
    expect(t.kcalFloor).toBeGreaterThanOrEqual(b.energy.bmr);
    expect(t.kcalFloor).toBeGreaterThanOrEqual(SAFETY.minDailyKcal[p.sex]);
    // Defizit im Rahmen – auch am Ruhetag darf es nicht unter die Mindestzufuhr drücken
    expect(t.dailyDeficitKcal).toBeLessThanOrEqual(SAFETY.maxDailyDeficitKcal);
    expect(t.dailyDeficitKcal).toBeLessThanOrEqual(Math.max(0, b.energy.restDayTdee - t.kcalFloor));
    expect(t.restDay.kcal).toBe(b.energy.restDayTdee - t.dailyDeficitKcal);
    // Wochenrate im Rahmen (ohne Rundungs-Toleranz)
    const maxPercent = p.age < 18 ? SAFETY.maxWeeklyLossPercentMinor : SAFETY.maxWeeklyLossPercentAdult;
    expect(b.weight.weeklyRateKg).toBeLessThanOrEqual((maxPercent / 100) * p.targetWeightKg);
    expect(b.weight.weeklyRateKg).toBeLessThanOrEqual(b.weight.maxWeeklyLossKg + 0.005);
    // Wasser-Cut im Rahmen (ohne Rundungs-Toleranz)
    expect(b.weight.waterCutKg).toBeLessThanOrEqual(0.03 * p.targetWeightKg + 1e-9); // 1e-9 = nur Gleitkomma-Rundung
    if (p.age < 18) expect(b.weight.waterCutKg).toBe(0);
    // Diät + Wasser-Cut = Gesamtabnahme
    expect(b.weight.dietLossKg + b.weight.waterCutKg).toBeCloseTo(b.weight.totalLossKg, 1);
  });
});

describe('Testbericht 19.12.: Mindestzufuhr und Hinweise', () => {
  it('Gewicht halten: Kalorienziel nie unter der Mindestzufuhr', () => {
    const b = calcPlanBasis(
      profile({ sex: 'female', age: 70, heightCm: 160, currentWeightKg: 50, targetWeightKg: 50, trainingSessions: [], weightCutWanted: false }),
      TODAY,
    );
    expect(b.mode).toBe('maintain');
    expect(b.energy.restDayTdee).toBeLessThan(SAFETY.minDailyKcal.female);
    expect(b.targets!.restDay.kcal).toBeGreaterThanOrEqual(b.targets!.kcalFloor);
    expect(b.targets!.trainingDay.kcal).toBeGreaterThanOrEqual(b.targets!.kcalFloor);
    expect(allText(b)).toContain('Mindestzufuhr');
  });

  it('unter 18 mit Weightcut-Wunsch: erklärt auch bei Ablehnung, dass kein Cut geplant wird', () => {
    const b = calcPlanBasis(profile({ age: 17, fightDate: '2027-01-30', currentWeightKg: 80, targetWeightKg: 74 }), TODAY);
    expect(b.status).toBe('rejected');
    expect(allText(b)).toContain('Unter 18 planen wir grundsätzlich keinen Wasser-Cut');
  });
});
