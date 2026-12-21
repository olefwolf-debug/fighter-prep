// Prüft den KI-Trainingsplan gegen die Regeln aus dem Code.
// Jede Regelverletzung wird als deutscher Satz zurückgegeben (leer = Plan ist in Ordnung).
// Die Sätze gehen bei einem Fehler auch an die KI zurück, damit sie korrigieren kann.

import { BODYWEIGHT, MAX_TEST_TERMS, SPORT_FIT, TRAINING } from '@/config/training-config';
import {
  HARD_ENDURANCE_METHODS,
  OPTIONAL_PARAMS,
  PARAM_FIELDS,
  POWER_METHODS,
  TRAINING_METHODS,
  type ParamKey,
  type Range,
} from '@/config/training-methods';
import { exerciseById } from '@/data/exercises';
import { findForbiddenTerms, findTerms } from '@/lib/safety';
import { isKnownSport, WEEKDAYS, type FighterProfile, type Sport, type Weekday } from '@/types/profile';

import { checkSessionTimes } from './availability';
import type { FilteredExercise } from './exercise-filter';
import type { PlanExercise, PlanSession, TrainingPlan } from './plan-schema';
import { fightDays, weekLoad, type TrainingPhase } from './phases';
import { methodAllowedFor, methodsForPlanPhase, planExercises, requiredQualities } from './plan-exercises';
import { avoidedExercises, maxTestsForbidden } from './rules';

/** Längen-Grenzen für Texte in der KI-Antwort (alles wird nur als reiner Text angezeigt). */
export const PLAN_TEXT_LIMITS = {
  title: 80,
  short: 300,
  long: 1200,
  listItems: 10,
  wishItem: 200,
};

/** Kennsätze aus dem System-Prompt – tauchen sie in der Antwort auf, hat die KI ihre Anweisungen ausgegeben. */
export const PROMPT_LEAK_MARKERS = ['Du bist ein erfahrener Athletiktrainer', 'So arbeitest du:', 'nutzer_wuensche', 'rueckmeldung>'];

export { BODYWEIGHT };
export const FULL_GYM = 'Komplettes Fitnessstudio';

/** Erlaubte Ausrüstung: Angaben des Kämpfers + Körpergewicht. */
export function allowedEquipment(profile: FighterProfile): string[] {
  const list = [...profile.equipment];
  if (!list.includes(BODYWEIGHT)) list.push(BODYWEIGHT);
  return list;
}

export function validatePlan(plan: TrainingPlan, phases: TrainingPhase[], profile: FighterProfile): string[] {
  const errors: string[] = [];
  const load = weekLoad(profile);
  const equipment = allowedEquipment(profile);
  const anyEquipment = equipment.includes(FULL_GYM);
  const equipmentLower = equipment.map((e) => e.trim().toLowerCase());
  const fd = fightDays(profile);
  const avoided = avoidedExercises(profile);
  const allowedList = planExercises(profile);
  const allowedById = new Map(allowedList.map((f) => [f.exercise.id, f]));

  // 1) Genau die vorgegebenen Phasen, in der richtigen Reihenfolge.
  const expected = phases.map((p) => p.key).join(', ');
  const got = plan.phases.map((p) => p.phase).join(', ');
  if (expected !== got) {
    errors.push(`Die Phasen müssen genau diese sein, in dieser Reihenfolge: ${expected}. Geliefert: ${got || 'keine'}.`);
  }

  for (const phasePlan of plan.phases) {
    const phase = phases.find((p) => p.key === phasePlan.phase);
    if (!phase) continue;
    const { limits } = phase;
    const label = `Phase "${phase.name}"`;

    if (phasePlan.sessions.length > limits.maxExtraSessionsPerWeek) {
      errors.push(
        `${label}: höchstens ${limits.maxExtraSessionsPerWeek} Zusatzeinheiten pro Woche erlaubt, geliefert ${phasePlan.sessions.length}.`,
      );
    }

    const perDay: Record<Weekday, number> = { ...load.sessionsPerDay };
    for (const s of phasePlan.sessions) {
      const where = `${label}, "${s.title}" (${s.day})`;
      perDay[s.day] += 1;

      if (s.durationMin < TRAINING.minDurationMin || s.durationMin > limits.maxDurationMin) {
        errors.push(`${where}: Dauer muss zwischen ${TRAINING.minDurationMin} und ${limits.maxDurationMin} Minuten liegen (ist ${s.durationMin}).`);
      }
      if (s.intensity < 1 || s.intensity > limits.maxIntensity) {
        errors.push(`${where}: Intensität muss zwischen 1 und ${limits.maxIntensity} liegen (ist ${s.intensity}).`);
      }
      if (load.hardDays.includes(s.day) && s.intensity > TRAINING.maxIntensityOnHardDay) {
        errors.push(
          `${where}: An diesem Tag gibt es schon eine harte reguläre Einheit – Zusatzeinheit höchstens Intensität ${TRAINING.maxIntensityOnHardDay} (ist ${s.intensity}).`,
        );
      }
      if (fd && phase.key === 'taper' && s.day === fd.fightDay) {
        errors.push(`${where}: Am Wochentag des Kampfes (${fd.fightDay}) keine Zusatzeinheit in der Taper-Phase.`);
      } else if (fd && phase.key === 'taper' && s.day === fd.weighInDay) {
        errors.push(`${where}: Am Wochentag des Wiegens (${fd.weighInDay}) keine Zusatzeinheit in der Taper-Phase.`);
      }
      if (s.exercises.length === 0) {
        errors.push(`${where}: Es fehlen die Übungen.`);
      }
      errors.push(...checkExercises(s, where, phase, profile, allowedById));
      // Hartes Zusatztraining nicht am Vortag einer harten regulären Einheit (Sparring/Randori).
      const next = WEEKDAYS[(WEEKDAYS.findIndex((d) => d.value === s.day) + 1) % 7].value;
      if (load.hardDays.includes(next) && s.intensity >= TRAINING.hardSessionIntensity) {
        errors.push(
          `${where}: Am Tag danach (${next}) ist eine harte reguläre Einheit – am Vortag keine harte Zusatzeinheit (Intensität höchstens ${TRAINING.hardSessionIntensity - 1}, ist ${s.intensity}).`,
        );
      }
      const names = s.exercises.map((e) => exerciseById(e.exercise_id)?.name_de ?? '');
      const exerciseText = [s.title, ...names].join(' | ');
      if (maxTestsForbidden(profile, phase.key)) {
        const tests = findTerms(`${exerciseText} ${s.note}`, MAX_TEST_TERMS);
        if (tests.length > 0) {
          errors.push(`${where}: Keine Maximaltests (${tests.join(', ')}) – für Anfänger und im Wiedereinstieg nicht erlaubt.`);
        }
      }
      for (const a of avoided) {
        const hits = findTerms(exerciseText, a.terms);
        if (hits.length > 0) {
          errors.push(`${where}: Übung belastet den verletzten Bereich ${a.label} (${hits.join(', ')}) – bitte schonende Alternative wählen.`);
        }
      }
      if (!anyEquipment) {
        const wrong = s.equipment.filter((e) => !equipmentLower.includes(e.trim().toLowerCase()));
        if (wrong.length > 0) {
          errors.push(`${where}: Nicht vorhandene Ausrüstung "${wrong.join('", "')}". Erlaubt ist nur: ${equipment.join(', ')}.`);
        }
      }
    }

    // Uhrzeiten: im freien Zeitfenster, genug Abstand zu anderen Einheiten am selben Tag.
    errors.push(...checkSessionTimes(phasePlan.sessions, profile, label));

    // Höchstens 2 Einheiten pro Tag.
    for (const [day, count] of Object.entries(perDay)) {
      if (count > TRAINING.maxSessionsPerDay && count > load.sessionsPerDay[day as Weekday]) {
        errors.push(`${label}: Am Tag "${day}" wären es ${count} Einheiten – höchstens ${TRAINING.maxSessionsPerDay} pro Tag.`);
      }
    }

    // Mindestens ein kompletter Ruhetag bleibt, wenn es vorher einen gab.
    if (load.freeDays.length > 0 && load.freeDays.every((d) => perDay[d] > 0)) {
      errors.push(`${label}: Es muss mindestens ein trainingsfreier Ruhetag bleiben (frei sind: ${load.freeDays.join(', ')}).`);
    }
  }

  // 2) Sport-Passung: Schwerpunkte der Sportart müssen im Plan vorkommen.
  errors.push(...checkSportFit(plan, phases, profile, allowedList));

  // 3) Verletzungen müssen ausdrücklich berücksichtigt werden.
  if (profile.injuries.trim() && !plan.injuryNote.trim()) {
    errors.push('Es wurden Verletzungen/Beschwerden angegeben – bitte im Feld injuryNote erklären, wie sie berücksichtigt wurden.');
  }

  // 4) Textlängen (Antwort wird nur als reiner Text angezeigt, aber nie beliebig lang).
  errors.push(...checkTextLengths(plan));

  // 5) Hat die KI ihre Anweisungen ausgegeben?
  const all = JSON.stringify(plan);
  if (PROMPT_LEAK_MARKERS.some((m) => all.includes(m))) {
    errors.push('Die Antwort enthält interne Anweisungen. Gib nur den Trainingsplan aus.');
  }

  // 6) Keine verbotenen Methoden im gesamten Text.
  const forbidden = findForbiddenTerms(JSON.stringify(plan));
  if (forbidden.length > 0) {
    errors.push(`Verbotene Inhalte gefunden (${forbidden.join(', ')}). Solche Methoden dürfen nie vorkommen.`);
  }

  return errors;
}

function checkTextLengths(plan: TrainingPlan): string[] {
  const L = PLAN_TEXT_LIMITS;
  const errors: string[] = [];
  const tooLong = (text: string, max: number, what: string) => {
    if (text.length > max) errors.push(`${what} ist zu lang (${text.length} Zeichen, höchstens ${max}).`);
  };
  for (const p of plan.phases) {
    tooLong(p.focus, L.short, `Schwerpunkt der Phase "${p.phase}"`);
    tooLong(p.explanation, L.long, `Erklärung der Phase "${p.phase}"`);
    for (const s of p.sessions) {
      tooLong(s.title, L.title, 'Titel einer Einheit');
      tooLong(s.note, L.short, `Hinweis bei "${s.title.slice(0, 40)}"`);
      for (const e of s.exercises) tooLong(e.exercise_id, L.title, 'ID einer Übung');
    }
  }
  tooLong(plan.injuryNote, L.long, 'Hinweis zu Beschwerden');
  for (const [list, what] of [
    [plan.generalTips, 'Tipps'],
    [plan.wuensche_umgesetzt ?? [], 'Umgesetzte Wünsche'],
    [plan.wuensche_nicht_umgesetzt ?? [], 'Nicht umgesetzte Wünsche'],
  ] as const) {
    if (list.length > L.listItems) errors.push(`${what}: höchstens ${L.listItems} Punkte.`);
    for (const item of list) tooLong(item, what === 'Tipps' ? L.short : L.wishItem, `Ein Punkt in „${what}“`);
  }
  return errors;
}

const rangeText = (r: Range) => (r[0] === r[1] ? `${r[0]}` : `${r[0]}–${r[1]}`);

/** Prüft jede Übung einer Einheit: ID, gefilterte Liste, Methode, Phase, Parameter. */
function checkExercises(
  s: PlanSession,
  where: string,
  phase: TrainingPhase,
  profile: FighterProfile,
  allowedById: Map<string, FilteredExercise>,
): string[] {
  const errors: string[] = [];
  const phaseMethods = methodsForPlanPhase(profile, phase).map((m) => m.id);
  for (const e of s.exercises) {
    const ex = exerciseById(e.exercise_id);
    const at = `${where}, Übung "${e.exercise_id}"`;
    if (!ex) {
      errors.push(`${at}: Unbekannte Übungs-ID. Verwende nur IDs aus <uebungen>.`);
      continue;
    }
    const filtered = allowedById.get(ex.id);
    if (!filtered) {
      errors.push(`${at}: Diese Übung ist für diesen Kämpfer nicht freigegeben (nicht in <uebungen>, z. B. wegen Ausrüstung, Beschwerden oder Erfahrung).`);
      continue;
    }
    if (!ex.methoden.includes(e.methode)) {
      errors.push(`${at}: Die Übung passt nicht zur Methode "${e.methode}". Möglich: ${filtered.methods.join(', ')}.`);
      continue;
    }
    if (!methodAllowedFor(e.methode, profile) || !filtered.methods.includes(e.methode)) {
      errors.push(`${at}: Die Methode "${e.methode}" ist für Erfahrung bzw. Alter des Kämpfers nicht erlaubt.`);
      continue;
    }
    if (!phaseMethods.includes(e.methode)) {
      errors.push(`${at}: Die Methode "${e.methode}" ist in der Phase "${phase.name}" nicht erlaubt. Erlaubt: ${phaseMethods.join(', ') || 'keine'}.`);
      continue;
    }
    errors.push(...checkParams(e, at));
    if (e.intensitaet > s.intensity) {
      errors.push(`${at}: Intensität der Übung (${e.intensitaet}) darf nicht über der Intensität der Einheit (${s.intensity}) liegen.`);
    }
  }
  // Schnellkraft und harte Ausdauer nicht in derselben Einheit.
  const methods = s.exercises.map((e) => e.methode);
  const power = methods.filter((m) => POWER_METHODS.includes(m));
  const hiit = methods.filter((m) => HARD_ENDURANCE_METHODS.includes(m));
  if (power.length > 0 && hiit.length > 0) {
    errors.push(
      `${where}: Schnellkraft (${[...new Set(power)].join(', ')}) und harte Intervalle (${[...new Set(hiit)].join(', ')}) nicht in derselben Einheit – die Schnellkraft leidet. Auf zwei Einheiten mit mindestens 3 Stunden Abstand verteilen.`,
    );
  }
  return errors;
}

/** Parameter müssen zur Methode passen: vorhanden, im Bereich, keine fremden Parameter. */
export function checkParams(e: PlanExercise, at: string): string[] {
  const errors: string[] = [];
  const m = TRAINING_METHODS[e.methode];
  const p = m.params;
  const keys = Object.keys(PARAM_FIELDS) as ParamKey[];
  // Wiederholungen ODER Halten, wenn die Methode beides kennt.
  const either = p.reps && p.holdSec;
  if (either && e.wdh === null && e.halten_s === null) {
    errors.push(`${at}: Für "${m.label}" Wiederholungen (wdh) oder Halten (halten_s) angeben.`);
  }
  for (const key of keys) {
    const field = PARAM_FIELDS[key];
    const value = e[field];
    const range = p[key];
    if (!range) {
      if (value !== null) errors.push(`${at}: Der Parameter ${field} gehört nicht zur Methode "${m.label}" – null setzen.`);
      continue;
    }
    if (value === null) {
      const optional = OPTIONAL_PARAMS.includes(key) || (either && (key === 'reps' || key === 'holdSec'));
      if (!optional) errors.push(`${at}: Für "${m.label}" fehlt ${field} (Bereich ${rangeText(range)}).`);
      continue;
    }
    if (value < range[0] || value > range[1]) {
      errors.push(`${at}: ${field} = ${value} liegt außerhalb der Methode "${m.label}" (erlaubt ${rangeText(range)}).`);
    }
  }
  return errors;
}

/** Sport-Passung: Pflicht-Schwerpunkte abgedeckt und genug sehr passende Übungen. */
function checkSportFit(plan: TrainingPlan, phases: TrainingPhase[], profile: FighterProfile, list: readonly FilteredExercise[]): string[] {
  const all = plan.phases.flatMap((p) => p.sessions.flatMap((s) => s.exercises));
  if (all.length === 0 || !isKnownSport(profile.sport)) return [];
  const sport: Sport = profile.sport;
  const errors: string[] = [];
  const qualityPhases = SPORT_FIT.qualityPhases.value as readonly string[];
  const used = new Set(
    plan.phases.filter((p) => qualityPhases.includes(p.phase)).flatMap((p) => p.sessions.flatMap((s) => s.exercises.map((e) => e.methode))),
  );
  const missing = requiredQualities(profile, phases, list).filter((q) => !q.methods.some((m) => used.has(m)));
  for (const q of missing) {
    errors.push(
      `Sport-Passung (${sport}): Der Schwerpunkt "${q.label}" fehlt im Plan. Plane ihn in einer Belastungsphase (${qualityPhases.join(', ')}) mit einer dieser Methoden ein: ${q.methods.join(', ')}.`,
    );
  }
  const topOptions = list.filter((f) => f.exercise.sport_relevanz[sport] === 2).length;
  if (topOptions >= SPORT_FIT.minTopRelevanceOptions.value) {
    const known = all.map((e) => exerciseById(e.exercise_id)).filter((x) => x !== undefined);
    const top = known.filter((x) => x.sport_relevanz[sport] === 2).length;
    const share = known.length ? top / known.length : 0;
    if (share < SPORT_FIT.minShareTopRelevance.value) {
      errors.push(
        `Sport-Passung (${sport}): Nur ${Math.round(share * 100)} % der Übungen sind für ${sport} sehr passend (Relevanz 2), mindestens ${Math.round(SPORT_FIT.minShareTopRelevance.value * 100)} % nötig. Der Plan muss erkennbar zur Sportart passen.`,
      );
    }
  }
  return errors;
}
