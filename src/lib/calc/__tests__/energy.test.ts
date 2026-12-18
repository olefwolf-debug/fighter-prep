import { calcBmr, calcEnergy, sessionKcal } from '@/lib/calc/energy';
import { calcMacros } from '@/lib/calc/macros';
import type { TrainingSession } from '@/types/profile';

const session = (day: TrainingSession['day'], durationMin = 90, intensity = 7): TrainingSession => ({
  id: day + durationMin,
  day,
  startTime: '18:00',
  durationMin,
  intensity,
  type: '',
});

describe('Grundumsatz (Mifflin-St Jeor)', () => {
  it('rechnet für Männer richtig', () => {
    // 10*80 + 6,25*180 - 5*30 + 5 = 1780
    expect(calcBmr(80, 180, 30, 'male')).toBe(1780);
  });

  it('rechnet für Frauen richtig', () => {
    // 10*60 + 6,25*165 - 5*25 - 161 = 1345,25
    expect(calcBmr(60, 165, 25, 'female')).toBe(1345);
  });
});

describe('Trainingsverbrauch', () => {
  it('steigt mit Intensität und Dauer', () => {
    expect(sessionKcal({ durationMin: 60, intensity: 8 }, 80)).toBeGreaterThan(
      sessionKcal({ durationMin: 60, intensity: 4 }, 80),
    );
    expect(sessionKcal({ durationMin: 120, intensity: 5 }, 80)).toBe(
      2 * sessionKcal({ durationMin: 60, intensity: 5 }, 80),
    );
  });

  it('90 Min. Intensität 7 bei 80 kg ≈ 1000 kcal', () => {
    // MET 3 + 7*0,9 = 9,3 → (9,3-1) * 80 * 1,5 = 996
    expect(sessionKcal({ durationMin: 90, intensity: 7 }, 80)).toBe(996);
  });
});

describe('Gesamtumsatz', () => {
  it('ohne Training sind Trainings- und Ruhetag gleich', () => {
    const e = calcEnergy(80, 180, 30, 'male', []);
    expect(e.trainingDaysPerWeek).toBe(0);
    expect(e.trainingDayTdee).toBe(e.restDayTdee);
    expect(e.averageTdee).toBe(e.restDayTdee);
  });

  it('zählt mehrere Einheiten am selben Tag als einen Trainingstag', () => {
    const e = calcEnergy(80, 180, 30, 'male', [session('mo'), session('mo', 60, 5), session('mi')]);
    expect(e.trainingDaysPerWeek).toBe(2);
    expect(e.trainingDayTdee).toBeGreaterThan(e.restDayTdee);
  });
});

describe('Makros', () => {
  it.each([1600, 2200, 3000])('ergeben zusammen das Kalorienziel (%i kcal)', (kcal) => {
    const m = calcMacros(kcal, 75, true);
    const sum = m.proteinG * 4 + m.fatG * 9 + m.carbsG * 4;
    expect(Math.abs(sum - kcal)).toBeLessThanOrEqual(10);
  });

  it('Protein 2 g/kg in der Diät, Fett mindestens 0,8 g/kg', () => {
    const m = calcMacros(2000, 80, true);
    expect(m.proteinG).toBe(160);
    expect(m.fatG).toBeGreaterThanOrEqual(64);
  });
});
