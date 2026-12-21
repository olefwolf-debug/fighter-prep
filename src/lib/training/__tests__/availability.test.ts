// Zeitfenster fürs Zusatztraining (21.12.2026): Prüfung im Code, Formular, Beispielplan, Migration.

import { migrateProfile, migrateStoredPlan } from '@/lib/migrate';
import { isOutdated } from '@/lib/plan-store';
import { FighterProfileSchema } from '@/lib/profile-schema';
import { draftAvailabilityHint, profileToDraft, validateDraft } from '@/lib/profile-validation';
import { availabilityHint, availabilityLines, checkSessionTimes, daysWithTime, freeSlots } from '@/lib/training/availability';
import { examplePlan } from '@/lib/training/example-plan';
import { calcPhases } from '@/lib/training/phases';
import { buildTrainingUserPrompt } from '@/lib/training/prompt';
import { validatePlan } from '@/lib/training/validate-plan';
import type { Availability, FighterProfile } from '@/types/profile';
import { PERSONAS } from '../../../../tests/fixtures/personas';

const TODAY = '2026-12-21';
const base = (): FighterProfile => PERSONAS.find((p) => p.id === 'mma-profi-8w')!.build(TODAY);
const none = (): Availability => ({ mo: [], di: [], mi: [], do: [], fr: [], sa: [], so: [] });

describe('Uhrzeiten der Zusatzeinheiten', () => {
  const p = { ...base(), trainingSessions: [{ id: 'a', day: 'mo' as const, startTime: '18:00', durationMin: 90, intensity: 8, type: '' }] };
  const s = (day: 'mo' | 'di', startTime: string, intensity = 6, durationMin = 45) => ({ day, startTime, durationMin, intensity, title: 'X' });

  it('ohne Zeitfenster: zwischen 06:00 und 22:00 und mit Abstand zum Vereinstraining', () => {
    expect(checkSessionTimes([s('di', '07:00')], p, 'P')).toEqual([]);
    expect(checkSessionTimes([s('di', '05:30')], p, 'P')[0]).toContain('06:00');
    expect(checkSessionTimes([s('di', '21:30')], p, 'P')[0]).toContain('22:00');
    expect(checkSessionTimes([s('mo', '16:00')], p, 'P')[0]).toContain('Abstand');
    expect(checkSessionTimes([s('mo', '14:15')], p, 'P')).toEqual([]); // endet 15:00, 3 h vor 18:00
    expect(checkSessionTimes([s('di', '7:00')], p, 'P')[0]).toContain('Uhrzeit');
  });

  it('leichte Einheit am Tag einer harten Einheit braucht nur kurzen Abstand, wenn beide leicht sind', () => {
    const light = { ...p, trainingSessions: [{ ...p.trainingSessions[0], intensity: 3 }] };
    expect(checkSessionTimes([s('mo', '16:00', 3, 30)], light, 'P')).toEqual([]); // 16:30 → 18:00 = 1,5 h
    expect(checkSessionTimes([s('mo', '16:00', 3, 30)], p, 'P')[0]).toContain('3 Stunden'); // Verein ist hart
  });

  it('mit Zeitfenstern: Einheit muss komplett im Fenster liegen, an „keine Zeit“-Tagen gar nicht', () => {
    const a = none();
    a.di = [{ start: '06:30', end: '08:00' }];
    const q = { ...p, availability: a };
    expect(checkSessionTimes([s('di', '06:30')], q, 'P')).toEqual([]);
    expect(checkSessionTimes([s('di', '07:30')], q, 'P')[0]).toContain('nicht komplett');
    expect(checkSessionTimes([s('mo', '10:00')], q, 'P')[0]).toContain('keine Zeit');
  });

  it('zwei Zusatzeinheiten am selben Tag brauchen auch Abstand', () => {
    expect(checkSessionTimes([s('di', '07:00'), s('di', '08:00')], p, 'P').some((e) => e.includes('Abstand'))).toBe(true);
  });
});

describe('freie Zeit und ehrlicher Hinweis', () => {
  it('Vereinstraining mit Abstand wird aus dem Fenster herausgerechnet', () => {
    const a = none();
    a.mo = [{ start: '15:00', end: '22:00' }];
    const p = { ...base(), availability: a, trainingSessions: [{ id: 'a', day: 'mo' as const, startTime: '18:00', durationMin: 90, intensity: 8, type: '' }] };
    expect(freeSlots(p, 'mo')).toEqual([]); // 15–18 Uhr: weniger als 3 h vorher; nach 19:30 + 3 h = 22:30
    expect(daysWithTime(p)).toEqual([]);
    expect(availabilityHint(p, 3)).toContain('kein Platz');
  });

  it('zu wenig Tage → Hinweis mit Zahl; genug Tage oder keine Angabe → kein Hinweis', () => {
    const a = none();
    a.di = [{ start: '07:00', end: '08:00' }];
    a.do = [{ start: '07:00', end: '08:00' }];
    const p = { ...base(), availability: a };
    expect(availabilityHint(p, 3)).toContain('höchstens 2 Zusatzeinheiten');
    expect(availabilityHint({ ...p, availability: null }, 3)).toBeNull();
  });

  it('Anweisung an die KI nennt die Fenster und die Abstandsregel', () => {
    const a = none();
    a.sa = [{ start: '10:00', end: '12:00' }];
    const text = availabilityLines({ ...base(), availability: a });
    expect(text).toContain('- sa: 10:00–12:00');
    expect(text).toContain('- mo: keine Zeit');
    expect(text).toContain('3 Stunden');
    expect(buildTrainingUserPrompt({ ...base(), availability: a }, calcPhases(base(), TODAY), TODAY)).toContain('Freie Zeitfenster');
  });
});

describe('Beispielplan hält Zeitfenster ein', () => {
  it.each(PERSONAS.map((p) => p.id))('%s ohne und mit Zeitfenstern', (id) => {
    const p = PERSONAS.find((x) => x.id === id)!.build(TODAY);
    const phases = calcPhases(p, TODAY);
    expect(validatePlan(examplePlan(p, phases), phases, p)).toEqual([]);
    const a = none();
    a.di = [{ start: '06:00', end: '07:30' }];
    a.sa = [{ start: '09:00', end: '12:00' }];
    const q = { ...p, availability: a };
    const plan = examplePlan(q, phases);
    expect(validatePlan(plan, phases, q)).toEqual([]);
    for (const ph of plan.phases) for (const s of ph.sessions) expect(['di', 'sa']).toContain(s.day);
  });
});

describe('Formular, Server-Prüfung, Migration', () => {
  it('Formular: Fenster werden geprüft und zurück ins Formular übertragen', () => {
    const draft = profileToDraft(base());
    draft.availabilityOn = true;
    draft.availability!.mo = [{ id: 'w1', start: '7:00', end: '8:00' }];
    draft.availability!.di = [{ id: 'w2', start: '08:00', end: '08:10' }];
    draft.availability!.mi = [
      { id: 'w3', start: '06:00', end: '08:00' },
      { id: 'w4', start: '07:00', end: '09:00' },
    ];
    const r = validateDraft(draft, new Date(`${TODAY}T12:00:00`));
    expect(r.errors['availability.di.w2']).toContain('20 Minuten');
    expect(r.errors['availability.mi.w4']).toContain('Überschneidet');
    draft.availability!.di = [];
    draft.availability!.mi = [draft.availability!.mi[0]];
    const ok = validateDraft(draft, new Date(`${TODAY}T12:00:00`));
    expect(ok.profile?.availability?.mo).toEqual([{ start: '07:00', end: '08:00' }]);
    expect(ok.profile?.availability?.di).toEqual([]);
    const back = profileToDraft(ok.profile!);
    expect(back.availabilityOn).toBe(true);
    expect(back.availability!.mo[0].start).toBe('07:00');
    expect(draftAvailabilityHint(back)).not.toBeNull();
  });

  it('nicht angehakt = keine Angabe (wie bisher)', () => {
    const draft = profileToDraft(base());
    expect(validateDraft(draft, new Date(`${TODAY}T12:00:00`)).profile?.availability).toBeNull();
  });

  it('Server: ungültige Fenster werden abgelehnt, fehlende Angabe = null', () => {
    const p = base();
    expect(FighterProfileSchema.safeParse({ ...p, availability: undefined }).data?.availability).toBeNull();
    const bad = none();
    bad.mo = [{ start: '09:00', end: '08:00' }];
    expect(FighterProfileSchema.safeParse({ ...p, availability: bad }).success).toBe(false);
    const good = none();
    good.mo = [{ start: '07:00', end: '08:00' }];
    expect(FighterProfileSchema.safeParse({ ...p, availability: good }).success).toBe(true);
  });

  it('alte Profile und Pläne: keine Zeitfenster, Zusatzeinheiten ohne Uhrzeit; alte Pläne bleiben aktuell', () => {
    const old = { ...base() } as Record<string, unknown>;
    delete old.availability;
    const migrated = migrateProfile(old)!;
    expect(migrated.availability).toBeNull();
    const phases = calcPhases(migrated, TODAY);
    const plan = examplePlan(migrated, phases);
    const oldPlan = { ...plan, phases: plan.phases.map((ph) => ({ ...ph, sessions: ph.sessions.map(({ startTime: _s, ...rest }) => rest) })) };
    const stored = migrateStoredPlan({ plan: oldPlan, phases, profile: old, createdAt: TODAY, version: 2 })!;
    expect(stored.plan.phases.flatMap((ph) => ph.sessions).every((s) => s.startTime === '')).toBe(true);
    expect(isOutdated(stored, migrated)).toBe(false);
    const withTimes = { ...migrated, availability: none() };
    expect(isOutdated(stored, withTimes)).toBe(true);
  });
});
