import { demoProfile, demoTrainingPlan } from '@/lib/demo';
import { migrateProfile } from '@/lib/migrate';
import { isNutritionOutdated, isOutdated } from '@/lib/plan-store';
import { FighterProfileSchema } from '@/lib/profile-schema';
import { applyDraftPatch, profileToDraft, validateDraft } from '@/lib/profile-validation';
import { nextTraining, startClock, timeLeft } from '@/lib/start-clock';
import type { StoredTrainingPlan } from '@/lib/storage';
import type { FighterProfile } from '@/types/profile';

const T = '2026-12-22'; // Dienstag
const at = (day: number, h: number, m = 0) => new Date(2026, 11, day, h, m);
const { draft, profile } = demoProfile(at(22, 12)); // Kampf 16.03.2027, 20:00
const noFight: FighterProfile = { ...profile, fightDate: null, fightTime: null, weighInHoursBeforeFight: null, weightCutWanted: false };
const storedFor = (p: FighterProfile) => ({ ...demoTrainingPlan(p, T), profile: p, createdAt: `${T}T08:00:00.000Z`, version: 1 }) as StoredTrainingPlan;

describe('Zeit bis zum Kampf', () => {
  it('mit Uhrzeit: Tage, Stunden, Minuten', () => {
    expect(startClock(profile, null, at(22, 16, 40))).toEqual({ kind: 'kampf', left: { days: 84, hours: 3, minutes: 20 }, weighInDays: null });
    expect(timeLeft(at(22, 21), '2027-03-16', '20:00')).toEqual({ days: 83, hours: 23, minutes: 0 });
  });
  it('ohne Uhrzeit: nur Tage, zu jeder Tageszeit gleich', () => {
    for (const h of [0, 12, 23]) expect(startClock({ ...profile, fightTime: null }, null, at(22, h))).toMatchObject({ kind: 'kampf', left: { days: 84, hours: null, minutes: null } });
  });
  it('Zeitumstellung verschiebt nichts', () => {
    expect(timeLeft(new Date(2027, 2, 20, 18, 0), '2027-04-03', '18:00')).toEqual({ days: 14, hours: 0, minutes: 0 });
  });
  it('Kampftag, danach vorbei', () => {
    const p = { ...profile, fightDate: T, fightTime: '20:00' };
    expect(startClock(p, null, at(22, 18, 30))).toEqual({ kind: 'kampftag', left: { days: 0, hours: 1, minutes: 30 } });
    expect(startClock(p, null, at(22, 20, 0))).toEqual({ kind: 'kampftag', left: null });
    expect(startClock({ ...p, fightTime: null }, null, at(22, 8))).toEqual({ kind: 'kampftag', left: null });
    expect(startClock(p, null, at(23, 0))).toEqual({ kind: 'vorbei' });
  });
  it('Waage: nur mit Weightcut, ab 18 und in den letzten 7 Tagen', () => {
    const p = { ...profile, fightDate: '2026-12-27' }; // Wiegen am Tag davor
    const days = (x: FighterProfile) => (startClock(x, null, at(22, 9)) as { weighInDays: number | null }).weighInDays;
    expect(days(p)).toBe(4);
    expect(days({ ...p, weightCutWanted: false })).toBeNull();
    expect(days({ ...p, age: 17 })).toBeNull();
    expect(days({ ...p, fightDate: '2026-12-31' })).toBeNull();
    expect((startClock(p, null, at(27, 9)) as { kind: string }).kind).toBe('kampftag');
  });
});

describe('Ohne Kampfdatum und ohne Daten', () => {
  it('ohne Daten: leer', () => expect(startClock(null, null, at(22, 9))).toEqual({ kind: 'leer' }));
  it('ohne Plan: nächstes eigenes Training', () => {
    expect(startClock(noFight, null, at(22, 9))).toEqual({
      kind: 'training',
      next: { title: 'Sparring', iso: '2026-12-23', time: '18:30', days: 1, hours: 9, minutes: 30 },
      week: null,
      phaseKey: null,
    });
    expect(nextTraining(noFight, null, at(23, 18, 30))?.iso).toBe('2026-12-25'); // hat gerade begonnen → das nächste
  });
  it('gar kein Training', () => expect(nextTraining({ ...noFight, trainingSessions: [] }, null, at(22, 9))).toBeNull());
  it('mit Plan: Woche und Phase, Wochenwechsel nach 7 Tagen', () => {
    const stored = storedFor(noFight);
    expect(startClock(noFight, stored, at(22, 9))).toMatchObject({ week: 1, phaseKey: stored.phases[0].key });
    expect(startClock(noFight, stored, at(28, 9))).toMatchObject({ week: 1 });
    expect(startClock(noFight, stored, at(29, 9))).toMatchObject({ week: 2 });
  });
  it('Plan von einem abgesagten Kampf: keine falsche Woche', () => {
    expect(startClock(noFight, storedFor(profile), at(22, 9))).toMatchObject({ week: null, phaseKey: null });
  });
});

describe('Feld „Uhrzeit des Kampfes“', () => {
  it('ist freiwillig, wird geprüft und überlebt Bearbeiten und Laden', () => {
    expect(profile.fightTime).toBe('20:00');
    expect(profileToDraft(profile).fightTime).toBe('20:00');
    expect(migrateProfile(JSON.parse(JSON.stringify(profile)))?.fightTime).toBe('20:00');
    expect(FighterProfileSchema.safeParse(profile).success).toBe(true);
    expect(validateDraft({ ...draft, fightTime: '' }, at(22, 12)).profile?.fightTime).toBeNull();
    expect(validateDraft({ ...draft, fightTime: '25:00' }, at(22, 12)).errors.fightTime).toBeTruthy();
    expect(migrateProfile({ ...profile, fightTime: 'abends' })?.fightTime).toBeNull();
  });
  it('fehlt in alten Daten, ohne dass etwas kaputtgeht', () => {
    const old: Partial<FighterProfile> = { ...profile };
    delete old.fightTime;
    expect(migrateProfile(old)?.fightTime).toBeNull();
    expect(FighterProfileSchema.safeParse(old).success).toBe(true);
  });
  it('kein Kampfdatum → keine Uhrzeit', () => {
    const next = applyDraftPatch(draft, { noFightDate: true });
    expect(next.fightTime).toBe('');
    expect(validateDraft(next, at(22, 12)).profile?.fightTime).toBeNull();
  });
  it('macht keinen Plan veraltet', () => {
    const p = { ...profile, fightTime: '14:00' };
    expect(isOutdated(storedFor(profile), p)).toBe(false);
    expect(isNutritionOutdated({ profile }, p)).toBe(false);
  });
});
