import { PHASE_COLORS, phaseColor } from '@/config/phase-colors';
import { PHASE_KEYS } from '@/config/training-config';
import {
  addDays,
  calendarDay,
  clampIso,
  dayHourRange,
  initialIso,
  mondayOf,
  monthIsoGrid,
  monthsInRange,
  overviewMonths,
  phaseFrames,
  phaseSegments,
  planRange,
  stepIso,
  weekOf,
  zoomLevel,
} from '@/lib/plan-calendar';
import type { FightDays, TrainingPhase } from '@/lib/training/phases';
import type { TrainingPlan } from '@/lib/training/plan-schema';
import type { TrainingSession } from '@/types/profile';

const limits = { maxExtraSessionsPerWeek: 2, maxIntensity: 7, maxDurationMin: 45 };
const phase = (key: TrainingPhase['key'], name: string, startIso: string, endIso: string): TrainingPhase => ({
  key,
  name,
  purpose: '',
  startIso,
  endIso,
  weeks: 1,
  days: 7,
  limits,
});

// Kampf am Samstag, 13.02.2027 → Blöcke enden samstags, Phasen beginnen sonntags.
const phases: TrainingPhase[] = [
  phase('aufbau', 'Aufbau', '2027-01-10', '2027-01-23'),
  phase('spezifik', 'Spezifik', '2027-01-24', '2027-01-30'),
  phase('peak', 'Peak', '2027-01-31', '2027-02-06'),
  phase('taper', 'Taper', '2027-02-07', '2027-02-13'),
];

const session = (day: TrainingPlan['phases'][number]['sessions'][number]['day'], title: string) => ({
  day,
  startTime: '07:00',
  title,
  kind: 'kraft' as const,
  durationMin: 30,
  intensity: 5,
  equipment: [],
  exercises: [],
  note: '',
});

const plan: TrainingPlan = {
  phases: [
    { phase: 'aufbau', focus: '', explanation: '', sessions: [session('di', 'Kraft A'), session('do', 'Kraft B')] },
    { phase: 'spezifik', focus: '', explanation: '', sessions: [session('di', 'Spezifik')] },
    { phase: 'peak', focus: '', explanation: '', sessions: [] },
    { phase: 'taper', focus: '', explanation: '', sessions: [session('mo', 'Lockern')] },
  ],
  injuryNote: '',
  generalTips: [],
  wuensche_umgesetzt: [],
  wuensche_nicht_umgesetzt: [],
};

const regular: TrainingSession[] = [
  { id: 'b', day: 'di', startTime: '19:00', durationMin: 90, intensity: 7, type: 'Sparring' },
  { id: 'a', day: 'di', startTime: '07:30', durationMin: 60, intensity: 4, type: '' },
  { id: 'c', day: 'sa', startTime: '10:00', durationMin: 60, intensity: 6, type: '' },
];

const fight: FightDays = { fightIso: '2027-02-13', fightDay: 'sa', weighInIso: '2027-02-12', weighInDay: 'fr' };

describe('Phasenfarben', () => {
  it('jede Phase hat eine eigene Farbe, keine davon ist Rot wie die Zusatzeinheiten', () => {
    const values = PHASE_KEYS.map((k) => PHASE_COLORS[k]);
    expect(new Set(values).size).toBe(PHASE_KEYS.length);
    expect(values).not.toContain('#0c5f5a'); // Petrol steht für Zusatzeinheiten
    expect(values.every((c) => /^#[0-9a-f]{6}$/i.test(c))).toBe(true);
  });
  it('unbekannte Phase bekommt neutrales Grau', () => {
    expect(phaseColor('gibtsnicht')).toBe('#9ca3af');
    expect(phaseColor('peak')).toBe(PHASE_COLORS.peak);
  });
});

describe('Datumshilfen', () => {
  it('addDays über Monats- und Jahresgrenzen', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
  });
  it('mondayOf und weekOf', () => {
    expect(mondayOf('2027-01-10')).toBe('2027-01-04'); // Sonntag → Montag davor
    expect(mondayOf('2027-01-04')).toBe('2027-01-04');
    expect(weekOf('2027-02-13')).toEqual([
      '2027-02-08',
      '2027-02-09',
      '2027-02-10',
      '2027-02-11',
      '2027-02-12',
      '2027-02-13',
      '2027-02-14',
    ]);
  });
  it('planRange, monthsInRange, clamp', () => {
    expect(planRange(phases)).toEqual({ startIso: '2027-01-10', endIso: '2027-02-13' });
    expect(planRange([])).toBeNull();
    expect(monthsInRange('2026-12-20', '2027-02-13')).toEqual([
      { year: 2026, month0: 11 },
      { year: 2027, month0: 0 },
      { year: 2027, month0: 1 },
    ]);
    expect(clampIso('2026-01-01', '2027-01-10', '2027-02-13')).toBe('2027-01-10');
    expect(clampIso('2028-01-01', '2027-01-10', '2027-02-13')).toBe('2027-02-13');
    expect(initialIso('2027-01-20', '2027-01-10', '2027-02-13')).toBe('2027-01-20');
  });
  it('monthIsoGrid beginnt am Montag', () => {
    const grid = monthIsoGrid(2027, 1); // Feb 2027 beginnt Montag
    expect(grid[0][0]).toBe('2027-02-01');
    expect(grid.every((r) => r.length === 7)).toBe(true);
  });
});

describe('calendarDay', () => {
  it('ordnet Phase, reguläres Training (nach Uhrzeit) und Zusatzeinheiten zu', () => {
    const d = calendarDay('2027-01-12', phases, plan, regular, fight); // Dienstag, Aufbau
    expect(d.phaseKey).toBe('aufbau');
    expect(d.regular.map((s) => s.id)).toEqual(['a', 'b']);
    expect(d.extra.map((s) => s.title)).toEqual(['Kraft A']);
  });
  it('Zusatzeinheiten wechseln mit der Phase', () => {
    expect(calendarDay('2027-01-26', phases, plan, regular).extra.map((s) => s.title)).toEqual(['Spezifik']);
    expect(calendarDay('2027-02-02', phases, plan, regular).extra).toEqual([]);
  });
  it('markiert Wiege- und Kampftag', () => {
    expect(calendarDay('2027-02-12', phases, plan, regular, fight).isWeighIn).toBe(true);
    const f = calendarDay('2027-02-13', phases, plan, regular, fight);
    expect(f.isFight).toBe(true);
    expect(f.isWeighIn).toBe(false);
  });
  it('Wiegen am Kampftag selbst wird nicht doppelt markiert', () => {
    const same = { ...fight, weighInIso: fight.fightIso };
    expect(calendarDay('2027-02-13', phases, plan, regular, same).isWeighIn).toBe(false);
  });
  it('außerhalb der Vorbereitung: keine Phase, keine Einheiten', () => {
    const d = calendarDay('2027-01-05', phases, plan, regular, fight);
    expect(d.phaseKey).toBeNull();
    expect(d.regular).toEqual([]);
    expect(d.extra).toEqual([]);
  });
});

describe('phaseSegments – Umrandung statt Füllung', () => {
  it('teilt eine Woche an der Phasengrenze', () => {
    const segs = phaseSegments(weekOf('2027-01-25'), phases); // Mo 25.01. – So 31.01.
    expect(segs).toEqual([
      { phaseKey: 'spezifik', startCol: 0, length: 6, opensLeft: false, closesRight: true },
      { phaseKey: 'peak', startCol: 6, length: 1, opensLeft: true, closesRight: false },
    ]);
  });
  it('lässt Tage vor dem Start und leere Felder frei', () => {
    const segs = phaseSegments(['2027-01-04', '2027-01-05', null, '2027-01-07', '2027-01-08', '2027-01-09', '2027-01-10'], phases);
    expect(segs).toEqual([{ phaseKey: 'aufbau', startCol: 6, length: 1, opensLeft: true, closesRight: false }]);
  });
  it('eine Phase über eine ganze Woche bleibt ein Abschnitt', () => {
    const segs = phaseSegments(weekOf('2027-01-12'), phases);
    expect(segs).toHaveLength(1);
    expect(segs[0]).toMatchObject({ phaseKey: 'aufbau', startCol: 0, length: 7, opensLeft: false, closesRight: false });
  });
});

describe('phaseFrames – ein Rahmen um die ganze Phase', () => {
  const two = [phase('aufbau', 'A', '2027-02-03', '2027-02-16'), phase('peak', 'P', '2027-02-17', '2027-03-10')];
  const f = phaseFrames(monthIsoGrid(2027, 1), two); // Februar 2027: 1. = Montag
  it('keine Linie zwischen zwei Wochen derselben Phase', () => {
    expect(f[0][3]).toMatchObject({ phaseKey: 'aufbau', top: true, bottom: false, left: false, right: false });
    expect(f[1][3]).toMatchObject({ top: false, left: false, right: false });
  });
  it('Stufen am Anfang und Ende: Kanten und Innenecken', () => {
    expect(f[0][2]).toMatchObject({ top: true, left: true, bottom: false });
    expect(f[1][0]).toMatchObject({ top: true, left: true });
    expect(f[1][2]).toMatchObject({ topLeft: true });
    expect(f[1][1]).toMatchObject({ bottomRight: true });
    expect(f[2][1]).toMatchObject({ phaseKey: 'aufbau', right: true, bottom: true });
    expect(f[2][2]).toMatchObject({ phaseKey: 'peak', left: true, top: true });
  });
  it('außerhalb der Phasen kein Rahmen, am Monatsende geschlossen', () => {
    expect(f[0][1]).toBeNull();
    expect(f[3][6]).toMatchObject({ phaseKey: 'peak', bottom: true, right: true });
  });
});

describe('Zoom und Blättern', () => {
  it('zoomLevel bleibt an den Rändern stehen', () => {
    expect(zoomLevel('monat', 'rein')).toBe('woche');
    expect(zoomLevel('woche', 'rein')).toBe('tag');
    expect(zoomLevel('tag', 'rein')).toBe('tag');
    expect(zoomLevel('tag', 'raus')).toBe('woche');
    expect(zoomLevel('monat', 'raus')).toBe('gesamt');
    expect(zoomLevel('gesamt', 'raus')).toBe('gesamt');
    expect(zoomLevel('gesamt', 'rein')).toBe('monat');
  });
  it('stepIso je nach Stufe', () => {
    expect(stepIso('2027-01-31', 'tag', 1)).toBe('2027-02-01');
    expect(stepIso('2027-01-31', 'woche', -1)).toBe('2027-01-24');
    expect(stepIso('2027-01-31', 'monat', 1)).toBe('2027-02-01');
    expect(stepIso('2027-01-15', 'monat', -1)).toBe('2026-12-01');
  });
  it('dayHourRange zeigt nur die Stunden rund um das Training', () => {
    expect(dayHourRange([])).toEqual({ fromHour: 8, toHour: 20 });
    const t = (startTime: string, durationMin: number) => ({ id: startTime, day: 'mo' as const, startTime, durationMin, intensity: 5, type: '' });
    expect(dayHourRange([t('18:00', 75)])).toEqual({ fromHour: 17, toHour: 21 });
    expect(dayHourRange([t('05:45', 60), t('21:30', 90)])).toEqual({ fromHour: 4, toHour: 24 });
    expect(dayHourRange([t('23:00', 30)])).toEqual({ fromHour: 21, toHour: 24 });
  });
});

describe('Gesamtansicht (alle Monate)', () => {
  it('enthält alle Monate inkl. angeschnittener, jeweils als ganzer Monat', () => {
    const months = overviewMonths('2026-12-20', '2027-02-13');
    expect(months.map((m) => [m.year, m.month0])).toEqual([
      [2026, 11],
      [2027, 0],
      [2027, 1],
    ]);
    // Dezember: ganzer Monat im Raster (1.–31.), aber nur 12 Tage im Plan.
    const dec = months[0].grid.flat().filter((d) => d !== null);
    expect(dec[0]).toBe('2026-12-01');
    expect(dec).toHaveLength(31);
    expect(months[0]).toMatchObject({ partial: true, daysInPlan: 12 });
    expect(months[1]).toMatchObject({ partial: false, daysInPlan: 31 });
    expect(months[2]).toMatchObject({ partial: true, daysInPlan: 13 });
  });

  it('Plan innerhalb eines Monats → genau ein (angeschnittener) Monat', () => {
    const months = overviewMonths('2027-03-03', '2027-03-20');
    expect(months).toHaveLength(1);
    expect(months[0]).toMatchObject({ year: 2027, month0: 2, partial: true, daysInPlan: 18 });
  });

  it('Jahreswechsel und lange Pläne', () => {
    const months = overviewMonths('2027-01-01', '2028-12-31');
    expect(months).toHaveLength(24);
    expect(months.every((m) => !m.partial)).toBe(true);
  });

  it('kein Blättern in der Gesamtansicht', () => {
    expect(stepIso('2027-01-15', 'gesamt', 1)).toBe('2027-01-15');
  });
});
