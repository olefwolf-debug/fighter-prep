// Ein vom Code gebauter Beispielplan im neuen Format (Paket 4), der alle Prüfungen besteht.
// Genutzt für den Vorschau-Modus (demo.ts) und als Grundlage in Tests. Ersetzt NICHT die KI –
// er ist bewusst schlicht: konservative Parameter (untere Grenzen, viel Reserve).

import { BODYWEIGHT, TRAINING } from '@/config/training-config';
import { HARD_ENDURANCE_METHODS, PARAM_FIELDS, TRAINING_METHODS, type MethodId, type ParamKey } from '@/config/training-methods';
import { msg } from '@/i18n';
import { isKnownSport, WEEKDAYS, type FighterProfile, type Weekday } from '@/types/profile';

import { daysWithTime, freeSlots, toMin } from './availability';
import { profileEquipmentFor, type FilteredExercise } from './exercise-filter';
import { fightDays, weekLoad, type TrainingPhase } from './phases';
import type { PlanExercise, PlanSession, TrainingPlan } from './plan-schema';
import { methodsForPlanPhase, planExercises, requiredQualities } from './plan-exercises';
import type { SessionKind } from './session-kinds';

/** Tage für Zusatzeinheiten: freie Tage (einer bleibt Ruhetag), danach Tage mit leichtem Training. */
export function exampleDays(profile: FighterProfile): Weekday[] {
  const load = weekLoad(profile);
  const free = load.freeDays.slice(0, Math.max(0, load.freeDays.length - 1));
  const lightRegular = WEEKDAYS.map((d) => d.value).filter((d) => load.sessionsPerDay[d] === 1 && !load.hardDays.includes(d));
  const withTime = new Set(daysWithTime(profile));
  return [...free, ...lightRegular].filter((d) => withTime.has(d));
}

const LOAD_PHASES: readonly string[] = ['aufbau', 'spezifik', 'peak', 'belastung'];
const MOBILITY: readonly MethodId[] = ['mobilitaet', 'rumpf_anti_rotation', 'nacken_isometrie'];
const CONDITIONING: readonly MethodId[] = [...HARD_ENDURANCE_METHODS, 'grundlagenausdauer'];

interface Bucket {
  title: string;
  kind: SessionKind;
  match: (id: MethodId) => boolean;
}
const BUCKETS: Bucket[] = [
  { title: msg('Kraft & Schnellkraft'), kind: 'kraft', match: (id) => !CONDITIONING.includes(id) && !MOBILITY.includes(id) },
  { title: msg('Kondition'), kind: 'intervalle', match: (id) => CONDITIONING.includes(id) },
  { title: msg('Mobilität & Prehab'), kind: 'mobilitaet', match: (id) => MOBILITY.includes(id) },
];

/** Konservative Parameter: untere Grenzen, höchste Reserve; bei Wdh. oder Halten nur Wdh.; % 1RM weggelassen. */
export function exampleParams(exerciseId: string, methode: MethodId): PlanExercise {
  const p = TRAINING_METHODS[methode].params;
  const e: PlanExercise = {
    exercise_id: exerciseId, methode, saetze: null, wdh: null, halten_s: null, belastung_s: null, pause_s: null,
    dauer_min: null, last_prozent_1rm: null, rir: null, intensitaet: p.intensity[0],
  };
  for (const key of Object.keys(PARAM_FIELDS) as ParamKey[]) {
    const r = p[key];
    if (!r || key === 'intensity' || key === 'loadPct1RM') continue;
    if (key === 'holdSec' && p.reps) continue;
    (e[PARAM_FIELDS[key]] as number | null) = key === 'rir' ? r[1] : r[0];
  }
  return e;
}

function pick(list: readonly FilteredExercise[], method: MethodId, sport: string, used: Set<string>): FilteredExercise | undefined {
  const rel = (f: FilteredExercise) => (isKnownSport(sport) ? f.exercise.sport_relevanz[sport] : 0);
  return list
    .filter((f) => f.methods.includes(method) && !used.has(f.exercise.id))
    .sort((a, b) => rel(b) - rel(a))[0];
}

/** Wochenvorlagen aller Phasen – hält Grenzen, Pflicht-Schwerpunkte und Sport-Passung ein. */
export function exampleSessions(profile: FighterProfile, phases: TrainingPhase[]): Record<string, PlanSession[]> {
  const list = planExercises(profile);
  const required = requiredQualities(profile, phases, list);
  const days = exampleDays(profile);
  const fd = fightDays(profile);
  const cap = TRAINING.hardSessionIntensity - 1; // nie „hart“ → kein Konflikt mit dem Vortag harter Einheiten
  const out: Record<string, PlanSession[]> = {};

  const usedInLoad = new Set<string>();
  for (const phase of phases) {
    const phaseDays = phase.key === 'taper' && fd ? days.filter((d) => d !== fd.fightDay && d !== fd.weighInDay) : days;
    const maxI = Math.min(phase.limits.maxIntensity, cap);
    const methods = methodsForPlanPhase(profile, phase)
      .filter((m) => m.params.intensity[0] <= maxI)
      .map((m) => m.id);
    const used = new Set<string>();
    const sessions: PlanSession[] = [];
    for (const bucket of BUCKETS) {
      const inBucket = methods.filter(bucket.match);
      // Seltene Methoden zuerst, damit ihre wenigen Übungen nicht schon vergeben sind.
      const options = (id: MethodId) => list.filter((f) => f.methods.includes(id)).length;
      const prio = [...new Set(required.flatMap((q) => q.methods).filter((id) => inBucket.includes(id)))].sort((a, b) => options(a) - options(b));
      const order = [...new Set([...prio, ...inBucket])];
      const exercises: PlanExercise[] = [];
      const maxCount = Math.max(3, prio.length);
      for (const id of order) {
        if (exercises.length >= maxCount) break;
        const f = pick(list, id, profile.sport, used) ?? (prio.includes(id) ? pick(list, id, profile.sport, new Set(exercises.map((e) => e.exercise_id))) : undefined);
        if (!f) continue;
        used.add(f.exercise.id);
        exercises.push(exampleParams(f.exercise.id, id));
      }
      if (exercises.length === 0) continue;
      const equipment = [
        ...new Set(
          exercises.flatMap((e) =>
            list.find((f) => f.exercise.id === e.exercise_id)!.exercise.ausruestung.map((a) => profileEquipmentFor(a, profile.equipment, BODYWEIGHT) ?? BODYWEIGHT),
          ),
        ),
      ];
      sessions.push({
        day: 'mo', // wird unten gesetzt
        startTime: '',
        title: bucket.title,
        kind: bucket.kind === 'intervalle' && exercises.every((e) => e.methode === 'grundlagenausdauer') ? 'ausdauer' : bucket.kind,
        durationMin: Math.max(TRAINING.minDurationMin, Math.min(30, phase.limits.maxDurationMin)),
        intensity: Math.max(...exercises.map((e) => e.intensitaet)),
        equipment,
        exercises,
        note: '',
      });
    }
    // Jede Einheit an einen eigenen Tag, Startzeit = Beginn des ersten freien Abschnitts, in den sie passt.
    // Passen nicht alle Einheiten in die freie Zeit, kommen in Belastungsphasen zuerst die Schwerpunkte,
    // die in einer früheren Belastungsphase noch fehlten – so kommt jeder Pflicht-Schwerpunkt irgendwo vor.
    const placed: PlanSession[] = [];
    const freeDays = [...phaseDays];
    const isLoad = LOAD_PHASES.includes(phase.key);
    const short = phaseDays.length < Math.min(sessions.length, phase.limits.maxExtraSessionsPerWeek);
    const order = isLoad && short ? [...sessions.filter((s) => !usedInLoad.has(s.title)), ...sessions.filter((s) => usedInLoad.has(s.title))] : sessions;
    for (const s of order) {
      if (placed.length >= phase.limits.maxExtraSessionsPerWeek) break;
      const light = s.intensity <= TRAINING.lightMaxIntensity;
      const idx = freeDays.findIndex((d) => freeSlots(profile, d, light).some((w) => toMin(w.end) - toMin(w.start) >= s.durationMin));
      if (idx < 0) continue;
      const day = freeDays.splice(idx, 1)[0];
      const slot = freeSlots(profile, day, light).find((w) => toMin(w.end) - toMin(w.start) >= s.durationMin)!;
      placed.push({ ...s, day, startTime: slot.start });
    }
    out[phase.key] = placed;
    if (isLoad) placed.forEach((s) => usedInLoad.add(s.title));
  }
  return out;
}

/** Kompletter Beispielplan mit neutralen Texten. */
export function examplePlan(profile: FighterProfile, phases: TrainingPhase[]): TrainingPlan {
  const sessions = exampleSessions(profile, phases);
  return {
    phases: phases.map((p) => ({ phase: p.key, focus: p.name, explanation: p.purpose, sessions: sessions[p.key] ?? [] })),
    injuryNote: profile.injuries.trim() || profile.comeback ? msg('Übungen, die den betroffenen Bereich belasten, sind nicht im Plan.') : '',
    generalTips: [msg('7–9 Stunden Schlaf pro Nacht')],
    wuensche_umgesetzt: [],
    wuensche_nicht_umgesetzt: [],
  };
}
