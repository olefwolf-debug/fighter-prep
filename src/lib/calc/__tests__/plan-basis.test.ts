import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { calcPlanBasis, limitInputFor, type PlanBasis } from '@/lib/calc/plan-basis';
import { checkPlannedLoss } from '@/lib/calc/weight-limit';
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
    bodyFatPercent: 15,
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
    expect(b.dates.fightWeekStart).toBe('2027-03-25');
  });

  it('lehnt ab, wenn das Wiegen schon vorbei ist', () => {
    const b = calcPlanBasis(profile({ fightDate: '2027-01-02', weighInHoursBeforeFight: 36 }), TODAY);
    expect(b.status).toBe('rejected');
    expect(b.targets).toBeNull();
  });
});

describe('Ziel allein über die Ernährung', () => {
  const p = profile({ weightCutWanted: false, targetWeightKg: 78 });
  const b = calcPlanBasis(p, TODAY);

  it('2 kg in 13 Wochen: empfohlen, kein Cut', () => {
    expect(b.status).not.toBe('rejected');
    expect(b.level).toBe('recommended');
    expect(b.weight.cutKg).toBe(0);
    expect(b.weight.dietLossKg).toBeCloseTo(2, 5);
  });

  it('Kalorien = Verbrauch minus Defizit der ersten Woche (nie unter der Untergrenze)', () => {
    const t = b.targets!;
    expect(t.dailyDeficitKcal).toBeGreaterThan(0);
    expect(t.restDay.kcal).toBe(Math.max(t.kcalFloor, b.energy.restDayTdee - t.dailyDeficitKcal));
    expect(t.trainingDay.kcal).toBe(Math.max(t.kcalFloor, b.energy.trainingDayTdee - t.dailyDeficitKcal));
  });

  it('Gewichtskurve startet heute, endet beim Wiegen am Ziel und fällt stetig', () => {
    expect(b.curve[0]).toEqual({ date: '2027-01-01', weightKg: 80, label: 'Heute' });
    expect(b.curve[b.curve.length - 1]).toEqual({ date: '2027-04-01', weightKg: 78, label: 'Wiegen' });
    for (let i = 1; i < b.curve.length; i++) expect(b.curve[i].weightKg).toBeLessThanOrEqual(b.curve[i - 1].weightKg);
  });

  it('Wochenplan hält das Limit Woche für Woche ein', () => {
    const errors = checkPlannedLoss(
      { weeklyLossKg: b.dietWeeksPlan.map((w) => w.lossKg), acuteKg: b.weight.cutKg },
      limitInputFor(p, b.daysToWeighIn),
    );
    expect(errors).toEqual([]);
  });
});

describe('Akuter Cut in der Kampfwoche', () => {
  it('nutzt den Cut, wenn die Ernährung allein nicht reicht – so wenig wie nötig', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 76.7, fightDate: '2027-02-12' }), TODAY);
    expect(b.status).not.toBe('rejected');
    expect(b.level).toBe('recommended');
    expect(b.weight.cutKg).toBeGreaterThan(0);
    expect(b.weight.cutPercent).toBeLessThanOrEqual(b.limit.acute.maxPercent + 1e-9);
    expect(b.weight.dietLossKg + b.weight.cutKg).toBeCloseTo(3.3, 1);
    expect(b.weight.dehydrationPercent).toBe(0);
    expect(allText(b)).toContain('nicht darüber');
    expect(b.showMaxDisclaimer).toBe(true);
  });

  it('ohne Weightcut-Wunsch: abgelehnt, mit Hinweis auf den Cut', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 75, fightDate: '2027-02-12', weightCutWanted: false }), TODAY);
    expect(b.status).toBe('rejected');
    expect(allText(b)).toContain('„Weightcut“ „Ja“');
  });

  it('Wiegen 2 Std. vor dem Kampf: akuter Cut höchstens 1,5 %', () => {
    const b = calcPlanBasis(profile({ weighInHoursBeforeFight: 2, targetWeightKg: 74, fightDate: '2027-01-30' }), TODAY);
    expect(b.limit.acute.maxPercent).toBe(1.5);
    if (b.status !== 'rejected') expect(b.weight.cutPercent).toBeLessThanOrEqual(1.5 + 1e-9);
  });

  it('Bereich "maximal": Warnung und Hinweis auf Betreuung', () => {
    const p = profile({ targetWeightKg: 74.5, fightDate: '2027-02-12' });
    const b = calcPlanBasis(p, TODAY);
    expect(b.level).toBe('maximal');
    expect(b.status).toBe('warning');
    expect(b.showMaxDisclaimer).toBe(true);
    expect(allText(b)).toContain('Betreuung');
    expect(b.weight.dehydrationPercent).toBeGreaterThan(0);
    expect(allText(b)).toContain('zweite Person');
  });
});

describe('Freiwilliger Weightcut', () => {
  it('plant trotzdem einen Cut im empfohlenen Bereich, wenn gewünscht – mit Hinweis', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 78 }), TODAY);
    expect(b.weight.cutVoluntary).toBe(true);
    expect(b.weight.cutKg).toBeGreaterThan(0);
    expect(b.weight.cutPercent).toBeLessThanOrEqual(b.limit.acute.recommendedPercent + 1e-9);
    expect(allText(b)).toContain('auch ohne Weightcut');
  });

  it('ohne Wunsch kein Cut', () => {
    const b = calcPlanBasis(profile({ weightCutWanted: false, targetWeightKg: 78 }), TODAY);
    expect(b.weight.cutKg).toBe(0);
    expect(b.weight.cutVoluntary).toBe(false);
  });
});

describe('Unter 18 (Entscheidung Ole: Abnehm-/Weightcut-Pläne erst ab 18)', () => {
  it.each([13, 14, 17])('Alter %i: Abnehmen wird abgelehnt', (age) => {
    const b = calcPlanBasis(profile({ age, currentWeightKg: 60, targetWeightKg: 57, heightCm: 170 }), TODAY);
    expect(b.status).toBe('rejected');
    expect(allText(b)).toContain('erst ab 18');
    expect(b.weight.cutKg).toBe(0);
  });

  it('Gewicht halten geht (Trainingsplan bleibt möglich)', () => {
    const b = calcPlanBasis(profile({ age: 16, currentWeightKg: 60, targetWeightKg: 60, heightCm: 170 }), TODAY);
    expect(b.status).not.toBe('rejected');
    expect(b.mode).toBe('maintain');
  });

  it('unter 14: Hinweis an Eltern und Trainer', () => {
    const b = calcPlanBasis(profile({ age: 13, currentWeightKg: 45, targetWeightKg: 45, heightCm: 155 }), TODAY);
    expect(allText(b)).toContain('Eltern und Trainer');
  });

  it('18: Abnehmen ist möglich', () => {
    const b = calcPlanBasis(profile({ age: 18, targetWeightKg: 78 }), TODAY);
    expect(b.status).not.toBe('rejected');
  });
});

describe('Unrealistische Ziele', () => {
  it('10 kg in 2 Wochen: abgelehnt mit Empfehlungen, nie ein Plan', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 70, fightDate: '2027-01-16' }), TODAY);
    expect(b.status).toBe('rejected');
    expect(b.level).toBe('over');
    expect(b.targets).toBeNull();
    expect(b.dietWeeksPlan).toEqual([]);
    expect(allText(b)).toContain('Gewichtsklasse');
    expect(allText(b)).toContain('Wochen');
  });

  it('absurdes Ziel (30 % unter dem Gewicht): abgelehnt', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 56, heightCm: 170 }), TODAY);
    expect(b.status).toBe('rejected');
  });

  it('Zielgewicht mit BMI unter 18,5: abgelehnt (bleibt zusätzlich, Entscheidung Ole)', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 58, currentWeightKg: 62, bodyFatPercent: 20 }), TODAY);
    expect(b.status).toBe('rejected');
    expect(allText(b)).toContain('BMI');
    expect(allText(b)).toContain('60 kg');
  });

  it('empfohlene Vorlaufzeit reicht tatsächlich aus', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 70, fightDate: '2027-02-12' }), TODAY);
    expect(b.status).toBe('rejected');
    const match = /frühestens um den (\d{2})\.(\d{2})\.(\d{4})/.exec(allText(b));
    expect(match).not.toBeNull();
    const [, d, m, y] = match!;
    const retry = calcPlanBasis(profile({ targetWeightKg: 70, fightDate: `${y}-${m}-${d}` }), TODAY);
    expect(retry.status).not.toBe('rejected');
  });

  it('vorgeschlagene Gewichtsklasse ist tatsächlich erreichbar', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 70, fightDate: '2027-02-12' }), TODAY);
    const match = /erreichbar sind bis zum Wiegen etwa (\d+(?:,\d)?) kg/.exec(allText(b));
    expect(match).not.toBeNull();
    const kg = Number(match![1].replace(',', '.'));
    const retry = calcPlanBasis(profile({ targetWeightKg: kg, fightDate: '2027-02-12' }), TODAY);
    expect(retry.status).not.toBe('rejected');
  });
});

describe('Bereits am Ziel / Zunahme', () => {
  it('Ziel = aktuelles Gewicht: kein Defizit', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 80 }), TODAY);
    expect(b.mode).toBe('maintain');
    expect(b.level).toBe('none');
    expect(b.targets!.dailyDeficitKcal).toBe(0);
  });

  it('Ziel höher als aktuelles Gewicht: Verlust 0', () => {
    const b = calcPlanBasis(profile({ targetWeightKg: 84 }), TODAY);
    expect(b.mode).toBe('maintain');
    expect(b.weight.totalLossKg).toBe(0);
  });

  it('Gewicht halten: Kalorienziel nie unter der Mindestzufuhr', () => {
    const b = calcPlanBasis(
      profile({ sex: 'female', age: 70, heightCm: 160, currentWeightKg: 50, targetWeightKg: 50, bodyFatPercent: null, trainingSessions: [], weightCutWanted: false }),
      TODAY,
    );
    expect(b.targets!.restDay.kcal).toBeGreaterThanOrEqual(b.targets!.kcalFloor);
    expect(b.targets!.trainingDay.kcal).toBeGreaterThanOrEqual(b.targets!.kcalFloor);
  });
});

describe('Ohne gemessenes Körperfett', () => {
  it('schätzt, rechnet mit höchstens 1 %/Woche und weist darauf hin', () => {
    const b = calcPlanBasis(profile({ bodyFatPercent: null }), TODAY);
    expect(b.limit.bodyFat.measured).toBe(false);
    expect(b.limit.chronic.maxWeeklyPercent).toBe(1);
    expect(allText(b)).toContain('gemessener Wert');
  });
});

// ---------- Invarianten über viele Zufallsprofile ----------

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('Sicherheitsgrenzen werden nie überschritten (2000 Zufallsprofile)', () => {
  it('für jedes Profil', () => {
    const r = rng(42);
    const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];
    for (let i = 0; i < 2000; i++) {
      const sex = pick(['male', 'female'] as const);
      const height = 145 + Math.round(r() * 60);
      const current = Math.round((45 + r() * 110) * 10) / 10;
      const target = Math.round((current * (0.7 + r() * 0.35)) * 10) / 10;
      const days = 2 + Math.floor(r() * 300);
      const fight = new Date(Date.UTC(2027, 0, 1 + days)).toISOString().slice(0, 10);
      const p = profile({
        sex,
        age: 13 + Math.floor(r() * 60),
        heightCm: height,
        currentWeightKg: current,
        targetWeightKg: Math.max(35, target),
        bodyFatPercent: r() < 0.3 ? null : Math.round(3 + r() * 45),
        weighInHoursBeforeFight: pick([0, 2, 6, 12, 24, 30, 36, 48, 72]),
        weightCutWanted: r() < 0.6,
        trainingSessions: sessions.slice(0, Math.floor(r() * 4)),
        fightDate: fight,
      });
      const b = calcPlanBasis(p, TODAY);
      if (b.status === 'rejected') {
        expect(b.targets).toBeNull();
        continue;
      }
      const ctx = `Fall ${i}: ${JSON.stringify({ sex, current, target: p.targetWeightKg, days, age: p.age })}`;
      const t = b.targets!;
      const ffm = b.limit.fatFreeMassKg;
      // Zufuhr nie unter Grundumsatz und Energieverfügbarkeit ≥ 30 kcal/kg FFM
      expect(t.kcalFloor).toBeGreaterThanOrEqual(b.energy.bmr);
      expect(t.kcalFloor).toBeGreaterThanOrEqual(Math.floor(30 * ffm));
      expect(t.restDay.kcal).toBeGreaterThanOrEqual(t.kcalFloor);
      expect(t.trainingDay.kcal).toBeGreaterThanOrEqual(t.kcalFloor);
      for (const w of b.dietWeeksPlan) {
        if (w.lossKg > 0) {
          expect(w.intakeRestDayKcal).toBeGreaterThanOrEqual(w.intakeFloorKcal - 1e-6);
          expect(w.energyAvailability).toBeGreaterThanOrEqual(WL.minEnergyAvailabilityKcalPerKgFfm - 1e-6);
        }
        expect(w.lossKg).toBeLessThanOrEqual((WL.maxWeeklyPercentMeasured / 100) * w.startKg + 1e-9);
      }
      // Unter 18 nie Abnahme
      if (p.age < 18) expect(b.weight.totalLossKg === 0 || b.mode === 'maintain').toBe(true);
      // Plan nie über dem Limit
      expect(b.weight.dietLossKg).toBeLessThanOrEqual(b.limit.chronic.maxKg + 0.05);
      expect(b.weight.cutPercent).toBeLessThanOrEqual(b.limit.acute.maxPercent + 1e-6);
      expect(b.weight.cutPercent).toBeLessThanOrEqual(5.4 + 1e-9);
      expect(b.weight.dehydrationPercent).toBeLessThanOrEqual(b.limit.acute.dehydrationMaxPercent + 1e-6);
      if (b.mode === 'loss') expect(b.weight.totalLossKg).toBeLessThanOrEqual(b.weight.limitMaxKg + 0.05);
      if (!p.weightCutWanted) expect(b.weight.cutKg).toBe(0);
      if (b.mode === 'loss') expect(b.weight.dietLossKg + b.weight.cutKg).toBeCloseTo(b.weight.totalLossKg, 1);
      const errors = checkPlannedLoss(
        { weeklyLossKg: b.dietWeeksPlan.map((w) => w.lossKg), acuteKg: b.weight.cutKg, dehydrationPercent: b.weight.dehydrationPercent },
        limitInputFor(p, b.daysToWeighIn),
      );
      if (errors.length) throw new Error(`${ctx}: ${errors.join(' | ')}`);
    }
  });
});
