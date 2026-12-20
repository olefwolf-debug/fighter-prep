// Eigenes Kampfformat: Eingabe, Speichern, Migration, nächstes Regelwerk-Format, angepasste Intervalle, Prompt.

import { SPORT_PROFILES, fightFormatPlan, formatLabel } from '@/config/sport-profiles';
import { migrateProfile } from '@/lib/migrate';
import { planKey } from '@/lib/plan-store';
import { FighterProfileSchema } from '@/lib/profile-schema';
import { profileToDraft, validateDraft } from '@/lib/profile-validation';
import { buildTrainingUserPrompt, fightFormatLines } from '@/lib/training/prompt';
import { emptyDraft, type FighterProfile, type ProfileDraft } from '@/types/profile';

const TODAY = new Date(2027, 0, 1, 12);

const valid: ProfileDraft = {
  ...emptyDraft(),
  sport: 'Boxen',
  fightDate: '14.03.2027',
  currentWeight: '74,5',
  targetWeight: '72',
  height: '178',
  age: '25',
  sex: 'male',
  weighInHours: '24',
  sessions: [{ id: 'a', day: 'mo', startTime: '18:00', durationMin: '90', intensity: 7, type: 'Technik' }],
  equipment: ['Kurzhanteln'],
  nutritionWanted: false,
  weightCutWanted: false,
  experience: 'fortgeschritten',
};

const check = (d: Partial<ProfileDraft>) => validateDraft({ ...valid, ...d }, TODAY);

describe('Eingabe Kampfformat', () => {
  it('beide Felder leer → kein eigenes Format (Standard)', () => {
    const r = check({});
    expect(r.profile?.fightFormat).toBeNull();
  });

  it('übernimmt Runden und Minuten, auch halbe Minuten mit Komma', () => {
    expect(check({ fightRounds: '4', roundMinutes: '2' }).profile?.fightFormat).toEqual({ rounds: 4, roundMin: 2 });
    expect(check({ fightRounds: '3', roundMinutes: '1,5' }).profile?.fightFormat).toEqual({ rounds: 3, roundMin: 1.5 });
  });

  it('nur ein Feld ausgefüllt → Fehler am anderen', () => {
    expect(check({ fightRounds: '4' }).errors.roundMinutes).toBeDefined();
    expect(check({ roundMinutes: '3' }).errors.fightRounds).toBeDefined();
  });

  it('lehnt unsinnige Werte ab', () => {
    expect(check({ fightRounds: '0', roundMinutes: '3' }).errors.fightRounds).toBeDefined();
    expect(check({ fightRounds: '20', roundMinutes: '3' }).errors.fightRounds).toBeDefined();
    expect(check({ fightRounds: '2,5', roundMinutes: '3' }).errors.fightRounds).toBeDefined();
    expect(check({ fightRounds: '3', roundMinutes: '0' }).errors.roundMinutes).toBeDefined();
    expect(check({ fightRounds: '3', roundMinutes: '2,3' }).errors.roundMinutes).toBeDefined();
    expect(check({ fightRounds: '3', roundMinutes: 'drei' }).errors.roundMinutes).toBeDefined();
  });

  it('Speichern → Bearbeiten zeigt die Werte wieder an', () => {
    const p = check({ fightRounds: '3', roundMinutes: '1,5' }).profile!;
    const d = profileToDraft(p);
    expect(d.fightRounds).toBe('3');
    expect(d.roundMinutes).toBe('1,5');
    expect(profileToDraft(check({}).profile!).fightRounds).toBe('');
  });

  it('Server-Prüfung akzeptiert gültige und lehnt ungültige Formate ab', () => {
    const p = check({ fightRounds: '5', roundMinutes: '3' }).profile!;
    expect(FighterProfileSchema.safeParse(p).success).toBe(true);
    expect(FighterProfileSchema.safeParse({ ...p, fightFormat: { rounds: 99, roundMin: 3 } }).success).toBe(false);
    // Server: nur Sportarten aus der Liste ("Andere" entfernt)
    expect(FighterProfileSchema.safeParse({ ...p, sport: 'Andere' }).success).toBe(false);
    expect(FighterProfileSchema.safeParse({ ...p, sport: 'Sambo' }).success).toBe(false);
    expect(FighterProfileSchema.safeParse({ ...p, fightFormat: { rounds: 3, roundMin: 2.3 } }).success).toBe(false);
    const { fightFormat: _, ...old } = p;
    expect(FighterProfileSchema.safeParse(old).success).toBe(true);
  });

  it('alte Profile ohne Format bleiben gültig und ihr Plan gilt nicht als veraltet', () => {
    const p = check({}).profile!;
    const { fightFormat: _, ...old } = p;
    const migrated = migrateProfile(old)!;
    expect(migrated.fightFormat).toBeNull();
    expect(planKey(migrated)).toBe(planKey(old as FighterProfile));
    // Mit eigenem Format ändert sich der Plan-Schlüssel (Plan wird als veraltet erkannt).
    expect(planKey({ ...p, fightFormat: { rounds: 4, roundMin: 2 } })).not.toBe(planKey(p));
  });

  it('Migration verwirft kaputte Werte', () => {
    const p = check({}).profile!;
    expect(migrateProfile({ ...p, fightFormat: 'quatsch' })!.fightFormat).toBeNull();
    expect(migrateProfile({ ...p, fightFormat: { rounds: 4, roundMin: 2 } })!.fightFormat).toEqual({ rounds: 4, roundMin: 2 });
  });
});

describe('Nächstes Regelwerk-Format und angepasste Intervalle', () => {
  it('ohne eigenes Format: Standard, Intervalle unverändert', () => {
    const f = fightFormatPlan(SPORT_PROFILES.Boxen, null);
    expect(f.custom).toBe(false);
    expect(f.conditioning).toEqual([...SPORT_PROFILES.Boxen.conditioning]);
    expect(f.intensityHint).toBeNull();
  });

  it('Format wie im Regelwerk → keine Anpassung', () => {
    const f = fightFormatPlan(SPORT_PROFILES.Boxen, { rounds: 3, roundMin: 3 });
    expect(f.custom).toBe(false);
    expect(f.conditioning[0].workSec).toBe(180);
  });

  it('wählt das Format, das am nächsten kommt', () => {
    expect(fightFormatPlan(SPORT_PROFILES.Boxen, { rounds: 3, roundMin: 2 }).nearest.label).toContain('Junioren');
    expect(fightFormatPlan(SPORT_PROFILES.Boxen, { rounds: 10, roundMin: 3 }).nearest.label).toContain('Profi');
    expect(fightFormatPlan(SPORT_PROFILES.MMA, { rounds: 5, roundMin: 5 }).nearest.label).toContain('Titel');
    expect(fightFormatPlan(SPORT_PROFILES.BJJ, { rounds: 1, roundMin: 7 }).nearest.label).toContain('Lila');
  });

  it('passt Runden-Intervalle an die eigene Rundenlänge an, kurze Intervalle bleiben', () => {
    const f = fightFormatPlan(SPORT_PROFILES.Kickboxen, { rounds: 5, roundMin: 3 });
    expect(f.custom).toBe(true);
    expect(f.conditioning[0]).toMatchObject({ workSec: 180, restSec: 60 });
    expect(f.conditioning[0].ref).toContain('APP_STANDARD');
    expect(f.conditioning[1]).toEqual(SPORT_PROFILES.Kickboxen.conditioning[1]);
  });

  it('nie mehr Durchgänge als im Profil vorgesehen (Sicherheit)', () => {
    for (const [name, p] of Object.entries(SPORT_PROFILES)) {
      for (const own of [{ rounds: 15, roundMin: 3 }, { rounds: 1, roundMin: 15 }, { rounds: 12, roundMin: 0.5 }]) {
        const f = fightFormatPlan(p, own);
        f.conditioning.forEach((c, i) => {
          expect({ name, max: c.sets[1] <= p.conditioning[i].sets[1] }).toEqual({ name, max: true });
          expect(c.sets[0]).toBeLessThanOrEqual(c.sets[1]);
          expect(c.sets[0]).toBeGreaterThanOrEqual(1);
          expect(c.workSec).toBeGreaterThan(0);
          expect(c.restSec).toBeGreaterThan(0);
        });
      }
    }
  });

  it('deutlich längere oder kürzere Kampfzeit → Hinweis zur Intensität', () => {
    expect(fightFormatPlan(SPORT_PROFILES.Kickboxen, { rounds: 5, roundMin: 3 }).intensityHint).toBe('laenger');
    expect(fightFormatPlan(SPORT_PROFILES.MMA, { rounds: 3, roundMin: 3 }).intensityHint).toBe('kuerzer');
    expect(fightFormatPlan(SPORT_PROFILES.Boxen, { rounds: 3, roundMin: 3 }).intensityHint).toBeNull();
  });

  it('formatLabel liest sich verständlich', () => {
    expect(formatLabel(3, 180, 60)).toBe('3 × 3 Min., 1 Min. Pause');
    expect(formatLabel(2, 180, 30)).toBe('2 × 3 Min., 30 s Pause');
    expect(formatLabel(1, 240, 0)).toBe('1 Kampf × 4 Min.');
    expect(formatLabel(3, 90, 60)).toBe('3 × 1,5 Min., 1 Min. Pause');
  });
});

describe('Kampfformat im Prompt', () => {
  const base = () => check({}).profile!;

  it('nennt ohne eigene Angabe den Standard laut Regelwerk', () => {
    expect(fightFormatLines(base())).toContain('Standard laut Regelwerk');
    expect(fightFormatLines(base())).toContain('3 × 3 Min.');
  });

  it('eigenes Format: nächstes Regelwerk-Format, berechnete Intervalle und Intensitätshinweis', () => {
    const t = fightFormatLines({ ...base(), sport: 'Kickboxen', fightFormat: { rounds: 5, roundMin: 3 } });
    expect(t).toContain('vom Kämpfer angegeben): 5 × 3 Min.');
    expect(t).toContain('Nächstes Format laut Regelwerk');
    expect(t).toContain('180 s Arbeit');
    expect(t).toContain('weniger intensiv');
  });

  it('„Andere“ ohne eigenes Format: kein erfundenes Regelwerk-Format', () => {
    expect(fightFormatLines({ ...base(), sport: 'Sambo' })).toBe('');
    const t = fightFormatLines({ ...base(), sport: 'Sambo', fightFormat: { rounds: 2, roundMin: 5 } });
    expect(t).toContain('2 × 5 Min.');
    expect(t).not.toContain('Regelwerk:');
  });

  it('steht in der Nachricht an die KI', () => {
    const p: FighterProfile = { ...base(), fightFormat: { rounds: 4, roundMin: 2 } };
    const phases = [{ key: 'aufbau', name: 'Aufbau', startIso: '2027-01-04', endIso: '2027-02-14', purpose: 'x', limits: { maxExtraSessionsPerWeek: 3, maxIntensity: 7, maxDurationMin: 60 } }];
    const msg = buildTrainingUserPrompt(p, phases as never, '2027-01-01');
    expect(msg).toContain('Kampfformat (vom Kämpfer angegeben): 4 × 2 Min.');
  });
});
