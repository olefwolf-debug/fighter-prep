import { INJURY_REGIONS, type BodyRegion } from '@/config/injury-regions';
import { APP_STANDARD, SOURCE_IDS } from '@/config/sources';
import { METHOD_IDS } from '@/config/training-methods';
import { AUSRUESTUNG, EVIDENCE, EVIDENCE_IDS, EXERCISES, exerciseById } from '@/data/exercises';
import { normalize } from '@/lib/safety';
import { availableEquipment, filterExercises, maxDifficulty, shortList, type ExerciseFilterInput } from '@/lib/training/exercise-filter';
import { EQUIPMENT, SPORTS } from '@/types/profile';

const base: ExerciseFilterInput = { sport: 'Boxen', equipment: ['Komplettes Fitnessstudio'], injuries: [], experience: 'wettkampf', age: 25 };
const sentences = (t: string) => t.split(/[.!?](?:\s|$)/).filter((s) => s.trim().length > 0).length;

describe('Übungsbibliothek – Aufbau', () => {
  it('hat 150–220 Übungen', () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(150);
    expect(EXERCISES.length).toBeLessThanOrEqual(220);
  });

  it('IDs sind eindeutig und in snake_case', () => {
    const ids = EXERCISES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9_]+$/);
  });

  it('Namen sind eindeutig', () => {
    const names = EXERCISES.map((e) => e.name_de);
    expect(new Set(names).size).toBe(names.length);
  });

  it('Ausführung 2–4 Sätze, 1–3 Technikhinweise', () => {
    for (const e of EXERCISES) {
      const n = sentences(e.ausfuehrung);
      if (n < 2 || n > 4) throw new Error(`${e.id}: ${n} Sätze`);
      expect(e.technik.length).toBeGreaterThanOrEqual(1);
      expect(e.technik.length).toBeLessThanOrEqual(3);
    }
  });

  it('Regression/Progression verweisen auf vorhandene Übungen mit passender Schwierigkeit', () => {
    for (const e of EXERCISES) {
      if (e.regression_id) {
        const r = exerciseById(e.regression_id);
        if (!r || r.id === e.id) throw new Error(`${e.id}: Regression ${e.regression_id} fehlt`);
        expect(r.schwierigkeit).toBeLessThanOrEqual(e.schwierigkeit);
      }
      if (e.progression_id) {
        const p = exerciseById(e.progression_id);
        if (!p || p.id === e.id) throw new Error(`${e.id}: Progression ${e.progression_id} fehlt`);
        expect(p.schwierigkeit).toBeGreaterThanOrEqual(e.schwierigkeit);
      }
    }
  });

  it('Methoden, Ausrüstung, Belege und Relevanz sind gültig', () => {
    for (const e of EXERCISES) {
      expect(e.methoden.length).toBeGreaterThan(0);
      for (const m of e.methoden) expect(METHOD_IDS).toContain(m);
      expect(e.ausruestung.length).toBeGreaterThan(0);
      for (const a of e.ausruestung) expect(AUSRUESTUNG).toContain(a);
      if (e.ausruestung.includes('keine')) expect(e.ausruestung).toEqual(['keine']);
      expect(EVIDENCE_IDS).toContain(e.evidenz);
      expect(Object.keys(e.sport_relevanz).sort()).toEqual([...SPORTS].sort());
      for (const r of e.gegenanzeigen) expect(Object.keys(INJURY_REGIONS)).toContain(r);
    }
  });

  it('jede Belegs-Gruppe hat Text und gültige Quellen; „app“ nur mit APP_STANDARD', () => {
    for (const id of EVIDENCE_IDS) {
      const g = EVIDENCE[id];
      expect(g.text.length).toBeGreaterThan(20);
      expect(g.ref.length).toBeGreaterThan(0);
      for (const r of g.ref) expect([...SOURCE_IDS, APP_STANDARD]).toContain(r);
      if (g.staerke === 'app') expect(g.ref).toContain(APP_STANDARD);
    }
    // Jede Gruppe wird genutzt
    for (const id of EVIDENCE_IDS) expect(EXERCISES.some((e) => e.evidenz === id)).toBe(true);
  });

  it('jede Methode hat mindestens 3 Übungen', () => {
    for (const m of METHOD_IDS) {
      const n = EXERCISES.filter((e) => e.methoden.includes(m)).length;
      if (n < 3) throw new Error(`${m}: nur ${n}`);
    }
  });

  it('jede Ausrüstung kommt mindestens zweimal vor', () => {
    for (const a of AUSRUESTUNG) {
      const n = EXERCISES.filter((e) => e.ausruestung.includes(a)).length;
      if (n < 2) throw new Error(`${a}: nur ${n}`);
    }
  });

  it('jede Sportart hat genug sehr passende Übungen (Relevanz 2)', () => {
    for (const s of SPORTS) {
      const n = EXERCISES.filter((e) => e.sport_relevanz[s] === 2).length;
      if (n < 30) throw new Error(`${s}: nur ${n}`);
    }
  });

  it('Namen passen zu den Gegenanzeigen (sonst würde die spätere Namensprüfung die Übung ablehnen)', () => {
    for (const e of EXERCISES) {
      const name = normalize(e.name_de);
      for (const region of Object.keys(INJURY_REGIONS) as BodyRegion[]) {
        const hit = INJURY_REGIONS[region].avoid.find((t) => name.includes(normalize(t)));
        if (hit && !e.gegenanzeigen.includes(region)) throw new Error(`${e.id}: Name enthält „${hit}“, aber ${region} fehlt bei den Gegenanzeigen`);
      }
    }
  });

  it('Pflicht-Schwerpunkte sind abgedeckt', () => {
    const has = (pred: (e: (typeof EXERCISES)[number]) => boolean) => EXERCISES.some(pred);
    expect(has((e) => e.methoden.includes('rotation_explosiv') && e.ausruestung.includes('Medizinball'))).toBe(true);
    expect(has((e) => e.methoden.includes('griff_training') && e.ausruestung.includes('Seil/Tuch'))).toBe(true);
    expect(has((e) => e.id.startsWith('sprawl'))).toBe(true);
    expect(has((e) => e.id.includes('aufstehen'))).toBe(true);
    expect(has((e) => e.id.includes('kopenhagen'))).toBe(true);
    expect(has((e) => e.id.includes('nordic'))).toBe(true);
    expect(has((e) => e.methoden.includes('nacken_isometrie'))).toBe(true);
    expect(has((e) => e.sport_relevanz['Muay Thai'] === 2 && e.id.includes('knie'))).toBe(true);
  });
});

describe('Neue Ausrüstung im Profil', () => {
  it('Formular kennt die neuen Geräte', () => {
    for (const e of ['Medizinball', 'Widerstandsband', 'Seil / Handtuch', 'Rudergerät', 'Assault Bike']) expect(EQUIPMENT).toContain(e);
  });

  it('jede Profil-Ausrüstung ist zugeordnet; Körpergewicht und Laufen gehen immer', () => {
    const none = availableEquipment([]);
    expect([...none].sort()).toEqual(['Laufen', 'keine']);
    for (const e of EQUIPMENT) {
      if (e === 'Nur Körpergewicht') continue;
      expect(availableEquipment([e]).size).toBeGreaterThan(2);
    }
    expect(availableEquipment(['Laufband / Ergometer']).has('Fahrrad-Ergometer')).toBe(true);
    expect(availableEquipment(['Komplettes Fitnessstudio']).has('Langhantel')).toBe(true);
    expect(availableEquipment(['Komplettes Fitnessstudio']).has('Sandsack')).toBe(false);
  });
});

describe('Filter', () => {
  it('Knie-Beschwerden → keine Übung mit Knie-Gegenanzeige', () => {
    const list = filterExercises({ ...base, injuries: ['knie'] });
    expect(list.length).toBeGreaterThan(30);
    for (const { exercise } of list) expect(exercise.gegenanzeigen).not.toContain('knie');
  });

  it('jede Region filtert ihre Übungen heraus', () => {
    for (const r of Object.keys(INJURY_REGIONS) as BodyRegion[]) {
      for (const { exercise } of filterExercises({ ...base, injuries: [r] })) expect(exercise.gegenanzeigen).not.toContain(r);
    }
  });

  it('nur Körpergewicht → keine Geräte (außer Laufen)', () => {
    const list = filterExercises({ ...base, equipment: ['Nur Körpergewicht'] });
    expect(list.length).toBeGreaterThan(30);
    for (const { exercise } of list) for (const a of exercise.ausruestung) expect(['keine', 'Laufen']).toContain(a);
  });

  it('Jugendliche → keine ungeeigneten Übungen und keine schweren Maximalkraft-Methoden', () => {
    const list = filterExercises({ ...base, age: 16 });
    expect(list.length).toBeGreaterThan(30);
    for (const { exercise, methods } of list) {
      expect(exercise.geeignet_jugendliche).toBe(true);
      expect(methods).not.toContain('maximalkraft_schwer');
    }
  });

  it('Anfänger → keine Schwierigkeit 3 und keine Methoden über dem Erfahrungsstand', () => {
    const list = filterExercises({ ...base, experience: 'anfaenger' });
    expect(list.length).toBeGreaterThan(30);
    for (const { exercise, methods } of list) {
      expect(exercise.schwierigkeit).toBeLessThan(3);
      expect(methods).not.toContain('maximalkraft_schwer');
    }
  });

  it('Wiedereinstieg nach Verletzung oder langer Pause → höchstens Schwierigkeit 2', () => {
    expect(maxDifficulty('wettkampf', { reason: 'verletzung', pause: 'unter2w', note: '', clearance: true })).toBe(2);
    expect(maxDifficulty('wettkampf', { reason: 'sonstiges', pause: '3bis6m', note: '', clearance: null })).toBe(2);
    expect(maxDifficulty('wettkampf', { reason: 'sonstiges', pause: 'unter2w', note: '', clearance: null })).toBe(3);
    const list = filterExercises({ ...base, comeback: { reason: 'krankheit', pause: '1bis3m', note: '', clearance: true } });
    for (const { exercise } of list) expect(exercise.schwierigkeit).toBeLessThanOrEqual(2);
  });

  it('Sportart: nur Übungen mit Mindest-Relevanz', () => {
    const list = filterExercises({ ...base, sport: 'BJJ', minRelevance: 2 });
    expect(list.length).toBeGreaterThan(20);
    for (const { exercise } of list) expect(exercise.sport_relevanz.BJJ).toBe(2);
    expect(list.some(({ exercise }) => exercise.id === 'sandsack_runden')).toBe(false);
  });

  it('jede Sportart bekommt auch mit nur Körpergewicht genug Auswahl', () => {
    for (const s of SPORTS) {
      const list = filterExercises({ ...base, sport: s, equipment: [], experience: 'anfaenger', age: 16 });
      if (list.length < 25) throw new Error(`${s}: nur ${list.length}`);
    }
  });

  it('Kurzliste für die KI enthält nur ID, Name, Methoden und Relevanz', () => {
    const short = shortList(filterExercises(base), 'Boxen');
    expect(Object.keys(short[0]).sort()).toEqual(['id', 'methoden', 'name', 'relevanz']);
  });
});

describe('Schwach belegte Übungen nur ohne bessere Alternative (Entscheidung Ole)', () => {
  const ids = (input: ExerciseFilterInput) => filterExercises(input).map((f) => f.exercise.id);
  const weak = (id: string) => EVIDENCE[exerciseById(id)!.evidenz].staerke === 'schwach';
  const gym: ExerciseFilterInput = { ...base, equipment: ['Komplettes Fitnessstudio', 'Sandsack'] };
  const STRIKE = ['Boxen', 'Kickboxen', 'Muay Thai'] as const;
  const GRAPPLE = ['MMA', 'Ringen', 'Judo', 'BJJ'] as const;

  it('mit voller Ausrüstung: kein isoliertes Hüftstrecken, kein Kettlebell, kein Tragen/Strongman', () => {
    for (const sport of SPORTS) {
      const list = filterExercises({ ...gym, sport });
      for (const f of list) expect(['hueftstreckung_isoliert', 'kettlebell', 'tragen']).not.toContain(f.exercise.evidenz);
    }
  });

  it('Griff-Übungen bleiben bei Sportarten mit Ringen oder Bodenkampf', () => {
    for (const sport of GRAPPLE) expect(filterExercises({ ...gym, sport }).some((f) => f.exercise.evidenz === 'griff')).toBe(true);
  });

  it('keine Griff-Übungen und kein Griff-Grund bei reinen Schlag-/Trittsportarten', () => {
    for (const sport of STRIKE) {
      for (const equipment of [['Komplettes Fitnessstudio', 'Sandsack'], ['Nur Körpergewicht'], ['Kurzhanteln']]) {
        const list = filterExercises({ ...base, sport, equipment });
        expect(list.some((f) => f.exercise.evidenz === 'griff')).toBe(false);
        expect(list.some((f) => weak(f.exercise.id) && f.methods.includes('griff_training'))).toBe(false);
      }
    }
  });

  it('jede verbleibende schwach belegte Methode hat wirklich keine besser belegte Alternative', () => {
    const equipments = [['Nur Körpergewicht'], ['Kurzhanteln'], ['Kettlebell'], ['Komplettes Fitnessstudio', 'Sandsack'], ['Sandsack', 'Klimmzugstange']];
    const injuries: BodyRegion[][] = [[], ['knie'], ['knie', 'ruecken'], ['schulter']];
    for (const sport of SPORTS) {
      for (const equipment of equipments) {
        for (const inj of injuries) {
          const input: ExerciseFilterInput = { ...base, sport, equipment, injuries: inj };
          const all = filterExercises({ ...input, preferEvidence: false });
          const kept = filterExercises(input);
          const better = kept.filter((f) => !weak(f.exercise.id) || f.exercise.evidenz === 'griff');
          for (const f of kept.filter((k) => weak(k.exercise.id) && k.exercise.evidenz !== 'griff')) {
            for (const m of f.methods) {
              const alt = better.filter(
                (o) => o.methods.includes(m) && (m === 'griff_training' || o.exercise.belastete_regionen.some((r) => f.exercise.belastete_regionen.includes(r))),
              );
              expect(alt.map((a) => a.exercise.id)).toEqual([]);
            }
          }
          // Alles Nicht-Schwache bleibt unverändert erhalten.
          const strongAll = all.filter((f) => !weak(f.exercise.id)).map((f) => f.exercise.id);
          expect(strongAll.every((id) => kept.some((k) => k.exercise.id === id))).toBe(true);
        }
      }
    }
  });

  it('Hüftheben nur, wenn es nicht anders geht: mit Kurzhanteln und gesundem Knie nicht dabei', () => {
    expect(ids({ ...base, equipment: ['Kurzhanteln'] })).not.toContain('einbeiniges_hueftheben');
    expect(ids({ ...base, equipment: ['Komplettes Fitnessstudio'] })).not.toContain('hip_thrust_langhantel');
  });
});
