import { readFileSync } from 'fs';
import { join } from 'path';

import { APP_STANDARD, SOURCE_IDS } from '@/config/sources';
import { SPORT_PROFILES } from '@/config/sport-profiles';
import { LOAD_RULES, MONITORING, PHASE_KEYS, TAPER_EVIDENCE, TRAINING } from '@/config/training-config';
import { METHOD_IDS, TRAINING_METHODS, methodFor, methodsForPhase, type Range } from '@/config/training-methods';
import { sessionLoad, weeklyLoad } from '@/lib/training/monitoring';
import { SESSION_KINDS } from '@/lib/training/session-kinds';
import { TRAINING_SYSTEM_PROMPT, strengthEmphasisLine } from '@/lib/training/prompt';

const sourcesDoc = readFileSync(join(__dirname, '../../../docs/sources.md'), 'utf8');
const validRef = (r: string) => (SOURCE_IDS as readonly string[]).includes(r) || r === APP_STANDARD;
const okRange = (r: Range | undefined) => r === undefined || (r[0] <= r[1] && r[0] >= 0);

describe('Trainingsmethoden – Vollständigkeit', () => {
  it('jedes Quellen-Kürzel steht in docs/sources.md', () => {
    for (const id of SOURCE_IDS) expect(sourcesDoc).toContain(`\`${id}\``);
  });

  it.each(METHOD_IDS.map((id) => [id] as const))('%s hat Ziel, gültige Parameter, Phasen und Quellen', (id) => {
    const m = TRAINING_METHODS[id];
    expect(m.id).toBe(id);
    expect(m.goal.length).toBeGreaterThan(5);
    expect(m.kinds.length).toBeGreaterThan(0);
    for (const k of m.kinds) expect(SESSION_KINDS).toContain(k);
    const p = m.params;
    for (const r of [p.sets, p.reps, p.loadPct1RM, p.rir, p.holdSec, p.workSec, p.restSec, p.durationMin, p.intensity, p.perWeek]) {
      expect(okRange(r)).toBe(true);
    }
    expect(p.intensity[0]).toBeGreaterThanOrEqual(1);
    expect(p.intensity[1]).toBeLessThanOrEqual(10);
    expect(p.perWeek[0]).toBeGreaterThanOrEqual(1);
    expect(p.perWeek[1]).toBeLessThanOrEqual(4);
    if (p.loadPct1RM) expect(p.loadPct1RM[1]).toBeLessThanOrEqual(90);
    expect(m.phases.length).toBeGreaterThan(0);
    for (const ph of m.phases) expect(PHASE_KEYS).toContain(ph);
    expect(m.ref.length).toBeGreaterThan(0);
    expect(m.ref.every(validRef)).toBe(true);
    if (m.beginnerAlternative) expect(METHOD_IDS).toContain(m.beginnerAlternative);
  });

  it('alle Methoden aus den Sportprofilen existieren', () => {
    for (const p of Object.values(SPORT_PROFILES)) {
      for (const ids of Object.values(p.methods.byQuality)) for (const id of ids ?? []) expect(TRAINING_METHODS[id]).toBeDefined();
    }
  });
});

describe('Trainingsmethoden – Sicherheit', () => {
  it('kein Training bis zum Versagen bei Kraft und Schnellkraft', () => {
    for (const m of Object.values(TRAINING_METHODS)) if (m.params.rir) expect(m.params.rir[0]).toBeGreaterThanOrEqual(1);
  });

  it('Maximalkraft: unter 18 oder Anfänger → Kraft-Grundlage', () => {
    expect(methodFor('maximalkraft_schwer', 'fortgeschritten', 25)?.id).toBe('maximalkraft_schwer');
    expect(methodFor('maximalkraft_schwer', 'fortgeschritten', 16)?.id).toBe('kraft_grundlage');
    expect(methodFor('maximalkraft_schwer', 'anfaenger', 25)?.id).toBe('kraft_grundlage');
    expect(methodFor('schnellkraft_kontrast', 'anfaenger', 25)?.id).toBe('ballistik_medizinball');
  });

  it('Methode ohne Ersatz ist für Anfänger nicht erlaubt', () => {
    expect(methodFor('sprint_intervalle', 'anfaenger', 25)).toBeNull();
    expect(methodFor('sprint_intervalle', 'wettkampf', 25)?.id).toBe('sprint_intervalle');
  });

  it('in der Taper-Phase keine schweren Kraft- oder harten Intervallmethoden', () => {
    const taper = methodsForPhase(METHOD_IDS, 'taper', 'wettkampf', 25).map((m) => m.id);
    for (const hard of ['maximalkraft_schwer', 'runden_hiit', 'sprint_intervalle', 'tempo_intervalle', 'kraftausdauer_zirkel', 'plyometrie']) {
      expect(taper).not.toContain(hard);
    }
    expect(taper).toEqual(expect.arrayContaining(['mobilitaet', 'ballistik_medizinball']));
  });

  it('methodsForPhase liefert keine Doppelten (Ersatz und Original)', () => {
    const ids = methodsForPhase(['maximalkraft_schwer', 'kraft_grundlage'], 'aufbau', 'anfaenger', 25).map((m) => m.id);
    expect(ids).toEqual(['kraft_grundlage']);
  });

  it('Nacken: nur leichte, isometrische Belastung und kein Schutzversprechen', () => {
    const n = TRAINING_METHODS.nacken_isometrie;
    expect(n.params.intensity[1]).toBeLessThanOrEqual(5);
    expect(n.note).toContain('NICHT belegt');
  });
});

describe('Belastungsregeln mit Quellen', () => {
  it('jede Regel hat eine Quelle oder APP_STANDARD', () => {
    for (const group of [LOAD_RULES, TAPER_EVIDENCE, MONITORING]) {
      for (const r of Object.values(group)) {
        expect(r.ref.length).toBeGreaterThan(0);
        expect(r.ref.every(validRef)).toBe(true);
      }
    }
  });

  it('Werte wie in den Quellen', () => {
    expect(LOAD_RULES.hoursStrengthToPlyometrics.value).toBe(3);
    expect(LOAD_RULES.hoursEnduranceToPower.value).toBe(3);
    expect(LOAD_RULES.hoursHypertrophyToStrength.value).toBe(72);
    expect(LOAD_RULES.repsInReserveStrength.value).toEqual([1, 3]);
    expect(TAPER_EVIDENCE.weeks.value).toBe(2);
    expect(TAPER_EVIDENCE.volumeReductionPct.value).toEqual([41, 60]);
  });

  it('Taper wie in den Studien: 2 Wochen, Intensität im Vortaper gehalten', () => {
    expect(TRAINING.phaseWeeks.taper + TRAINING.phaseWeeks.vortaper).toBe(TAPER_EVIDENCE.weeks.value);
    expect(TRAINING.phaseLimits.vortaper.maxIntensity).toBe(TRAINING.phaseLimits.peak.maxIntensity);
    expect(TRAINING.phaseLimits.taper.maxIntensity).toBeLessThanOrEqual(5);
  });

  it('im Vortaper keine Volumen-Methoden (Zirkel, lange Intervalle)', () => {
    const ids = methodsForPhase(METHOD_IDS, 'vortaper', 'wettkampf', 25).map((m) => m.id);
    expect(ids).not.toContain('kraftausdauer_zirkel');
    expect(ids).not.toContain('tempo_intervalle');
    expect(ids).toContain('schnellkraft_kontrast');
  });
});

describe('Monitoring (Session-RPE)', () => {
  it('RPE × Minuten, ungültige Werte zählen 0', () => {
    expect(sessionLoad({ dateIso: '2027-01-04', source: 'zusatz', durationMin: 45, rpe: 7 })).toBe(315);
    expect(sessionLoad({ dateIso: '2027-01-04', source: 'zusatz', durationMin: 45, rpe: 12 })).toBe(0);
    expect(sessionLoad({ dateIso: '2027-01-04', source: 'zusatz', durationMin: -5, rpe: 5 })).toBe(0);
  });

  it('Wochensumme nur im Zeitraum', () => {
    const logs = [
      { dateIso: '2027-01-04', source: 'regulaer' as const, durationMin: 90, rpe: 8 },
      { dateIso: '2027-01-06', source: 'zusatz' as const, durationMin: 40, rpe: 6 },
      { dateIso: '2027-01-12', source: 'zusatz' as const, durationMin: 40, rpe: 6 },
    ];
    expect(weeklyLoad(logs, '2027-01-04', '2027-01-10')).toBe(720 + 240);
  });
});

describe('Kraft-Schwerpunkt je Sportart', () => {
  it('jede Sportart hat einen Kraft-Schwerpunkt mit gültiger Quelle', () => {
    for (const p of Object.values(SPORT_PROFILES)) {
      expect(p.strengthEmphasis.text.length).toBeGreaterThan(30);
      expect(p.strengthEmphasis.ref.every(validRef)).toBe(true);
    }
  });

  it('Schlagsport: Beine schwer, Oberkörper explosiv (beattie2022)', () => {
    for (const k of ['Boxen', 'Kickboxen', 'Muay Thai'] as const) {
      const e = SPORT_PROFILES[k].strengthEmphasis;
      expect(e.text).toContain('Beine');
      expect(e.text).toContain('explosiv');
      expect(e.ref).toContain('beattie2022');
    }
  });

  it('jede Sportart trainiert Maximalkraft (verbessert auch die Schnellkraft)', () => {
    for (const p of Object.values(SPORT_PROFILES)) {
      expect(p.methods.byQuality.maximalkraft).toContain('maximalkraft_schwer');
      expect(p.qualities.maximalkraft.weight).toBeGreaterThanOrEqual(2);
    }
  });

  it('Reserve-Regel hat Quellen für Kraft UND Schnellkraft', () => {
    expect(LOAD_RULES.repsInReserveStrength.ref).toEqual(expect.arrayContaining(['robinson2024', 'grgic2022', 'jukic2023']));
  });

  it('der KI-Auftrag nennt den Kraft-Schwerpunkt der Sportart', () => {
    const line = strengthEmphasisLine({ sport: 'Boxen' } as never);
    expect(line).toContain('Kraft-Schwerpunkt der Sportart');
    expect(line).toContain('Beine');
    expect(TRAINING_SYSTEM_PROMPT).toContain('nie bis zum Muskelversagen');
  });
});
