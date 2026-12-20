// Vorschau-Modus (GitHub Pages): Testdaten und ein Beispiel-Trainingsplan ohne KI und ohne Server.
// Aktiv nur, wenn die App mit EXPO_PUBLIC_VORSCHAU=1 gebaut wurde (npm run vorschau:bauen).

import { localIsoDate } from '@/lib/calendar';
import { formatGermanDate, validateDraft } from '@/lib/profile-validation';
import { calcPhases, fightDays, weekLoad, type TrainingPhase } from '@/lib/training/phases';
import type { PlanSession, TrainingPlan } from '@/lib/training/plan-schema';
import { BODYWEIGHT, TRAINING } from '@/config/training-config';
import { emptyDraft, newId, type FighterProfile, type ProfileDraft, type Weekday } from '@/types/profile';

export const IS_VORSCHAU = process.env.EXPO_PUBLIC_VORSCHAU === '1';

/** Erfundene Testperson – Kampf in 12 Wochen ab heute. */
export function demoDraft(today: Date = new Date()): ProfileDraft {
  const fight = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 84);
  return {
    ...emptyDraft(),
    sport: 'Boxen',
    fightDate: formatGermanDate(localIsoDate(fight)),
    currentWeight: '78,5',
    targetWeight: '75',
    height: '178',
    age: '27',
    sex: 'male',
    weighInHours: '24',
    sessions: [
      { id: newId(), day: 'mo', startTime: '18:30', durationMin: '90', intensity: 7, type: 'Technik' },
      { id: newId(), day: 'mi', startTime: '18:30', durationMin: '90', intensity: 9, type: 'Sparring' },
      { id: newId(), day: 'fr', startTime: '18:00', durationMin: '75', intensity: 7, type: 'Pratzen' },
    ],
    equipment: ['Kurzhanteln', 'Springseil'],
    injuries: 'Leichte Schmerzen im linken Knie',
    nutritionWanted: true,
    diet: 'omnivor',
    intolerances: ['Laktose'],
    dislikes: 'Pilze',
    weightCutWanted: true,
    experience: 'fortgeschritten',
    wishes: 'Zusatztraining am liebsten zu Hause, kein Laufen bei Regen.',
  };
}

export function demoProfile(today: Date = new Date()): { draft: ProfileDraft; profile: FighterProfile } {
  const draft = demoDraft(today);
  const { profile } = validateDraft(draft, today);
  if (!profile) throw new Error('Testdaten ungültig');
  return { draft, profile };
}

const TEMPLATES: Record<TrainingPhase['key'], { focus: string; explanation: string; sessions: Omit<PlanSession, 'day'>[] }> = {
  einstieg: {
    focus: 'Behutsam wieder anfangen',
    explanation: 'Nach der Pause startest du mit wenig Umfang und lockerer Intensität. So gewöhnt sich dein Körper wieder an die Belastung.',
    sessions: [
      { title: 'Leichte Kraft', kind: 'kraft', durationMin: 30, intensity: 4, equipment: [BODYWEIGHT], exercises: [{ name: 'Hüftheben (Glute Bridge)', dose: '2 × 12' }, { name: 'Unterarmstütz', dose: '2 × 30 s' }], note: 'Saubere Technik, kein Muskelversagen.' },
      { title: 'Mobilität', kind: 'mobilitaet', durationMin: 20, intensity: 2, equipment: [BODYWEIGHT], exercises: [{ name: 'Hüft- und Schultermobilität', dose: '20 min' }], note: '' },
    ],
  },
  belastung: {
    focus: 'Allgemeine Form verbessern',
    explanation: 'Ohne Kampftermin trainierst du Kraft, Ausdauer und Beweglichkeit gleichmäßig. Nach drei Wochen folgt eine leichtere Woche.',
    sessions: [
      { title: 'Kraft Ganzkörper', kind: 'kraft', durationMin: 45, intensity: 6, equipment: [BODYWEIGHT], exercises: [{ name: 'Hüftheben (Glute Bridge)', dose: '3 × 12' }, { name: 'Liegestütz', dose: '3 × 12' }], note: '' },
      { title: 'Lockerer Dauerlauf', kind: 'ausdauer', durationMin: 40, intensity: 5, equipment: [BODYWEIGHT], exercises: [{ name: 'Lauf im Gesprächstempo', dose: '35 min' }], note: '' },
      { title: 'Mobilität', kind: 'mobilitaet', durationMin: 25, intensity: 3, equipment: [BODYWEIGHT], exercises: [{ name: 'Mobilitätsroutine', dose: '25 min' }], note: '' },
    ],
  },
  entlastung: {
    focus: 'Erholen, dann von vorn',
    explanation: 'In der Entlastungswoche trainierst du deutlich weniger. Danach beginnt der Zyklus wieder mit drei Belastungswochen.',
    sessions: [
      { title: 'Lockern', kind: 'regeneration', durationMin: 25, intensity: 2, equipment: [BODYWEIGHT], exercises: [{ name: 'Dehnen & Spaziergang', dose: '25 min' }], note: '' },
    ],
  },
  aufbau: {
    focus: 'Grundkraft und Grundlagenausdauer aufbauen',
    explanation:
      'Zwei Krafteinheiten und ein ruhiger Lauf legen das Fundament. Sie liegen an Tagen ohne Sparring, damit du dort frisch bist.',
    sessions: [
      { title: 'Kraft Ganzkörper', kind: 'kraft', durationMin: 50, intensity: 6, equipment: [BODYWEIGHT], exercises: [{ name: 'Hüftheben (Glute Bridge)', dose: '3 × 12, 90 s Pause' }, { name: 'Liegestütz', dose: '3 × 12' }, { name: 'Unterarmstütz', dose: '3 × 40 s' }], note: 'Knieschonend: keine tiefen Beugungen.' },
      { title: 'Lockerer Dauerlauf', kind: 'ausdauer', durationMin: 40, intensity: 5, equipment: [BODYWEIGHT], exercises: [{ name: 'Lauf im Gesprächstempo', dose: '35 min' }, { name: 'Dehnen', dose: '5 min' }], note: '' },
      { title: 'Mobilität', kind: 'mobilitaet', durationMin: 25, intensity: 3, equipment: [BODYWEIGHT], exercises: [{ name: 'Hüft- und Schultermobilität', dose: '2 Runden à 10 min' }], note: '' },
    ],
  },
  spezifik: {
    focus: 'Schnellkraft und Rundenrhythmus',
    explanation: 'Intervalle im 3-Minuten-Takt bereiten dich auf die Runden vor. Die Kraft wird explosiver.',
    sessions: [
      { title: 'Schnellkraft', kind: 'kraft', durationMin: 45, intensity: 7, equipment: [BODYWEIGHT], exercises: [{ name: 'Explosive Liegestütz', dose: '4 × 6' }, { name: 'Medizinball-Würfe (alternativ Schattenboxen schnell)', dose: '5 × 20 s' }], note: '' },
      { title: 'Rundenintervalle', kind: 'intervalle', durationMin: 35, intensity: 7, equipment: [BODYWEIGHT], exercises: [{ name: 'Schattenboxen + Bergsteiger', dose: '6 × 3 min, 1 min Pause' }], note: '' },
      { title: 'Regeneration', kind: 'regeneration', durationMin: 25, intensity: 2, equipment: [BODYWEIGHT], exercises: [{ name: 'Spaziergang + Dehnen', dose: '25 min' }], note: '' },
    ],
  },
  peak: {
    focus: 'Schnell und scharf werden',
    explanation: 'Kurze, intensive Reize halten dich spritzig. Der Umfang sinkt schon etwas.',
    sessions: [
      { title: 'Sprint-Intervalle', kind: 'intervalle', durationMin: 30, intensity: 7, equipment: [BODYWEIGHT], exercises: [{ name: 'Kurze Sprints', dose: '8 × 15 s, 75 s Pause' }], note: '' },
      { title: 'Mobilität & Atmung', kind: 'mobilitaet', durationMin: 20, intensity: 2, equipment: [BODYWEIGHT], exercises: [{ name: 'Mobilitätsroutine', dose: '15 min' }, { name: 'Atemübung', dose: '5 min' }], note: '' },
    ],
  },
  vortaper: {
    focus: 'Weniger Umfang, gleiche Schärfe',
    explanation: 'Du trainierst deutlich weniger, aber die kurzen Reize bleiben schnell und hart. So wirst du frisch, ohne an Form zu verlieren.',
    sessions: [
      { title: 'Kurze Sprints', kind: 'intervalle', durationMin: 25, intensity: 8, equipment: [BODYWEIGHT], exercises: [{ name: 'Kurze Sprints', dose: '5 × 10 s, 90 s Pause' }], note: '' },
      { title: 'Mobilität', kind: 'mobilitaet', durationMin: 20, intensity: 2, equipment: [BODYWEIGHT], exercises: [{ name: 'Mobilitätsroutine', dose: '20 min' }], note: '' },
    ],
  },
  taper: {
    focus: 'Frisch in den Kampf gehen',
    explanation: 'Nur noch leichte Aktivierung. Dein Körper erholt sich und lädt die Energie für den Kampftag auf.',
    sessions: [
      { title: 'Leichte Aktivierung', kind: 'technik', durationMin: 20, intensity: 4, equipment: [BODYWEIGHT], exercises: [{ name: 'Schattenboxen locker', dose: '3 × 2 min' }], note: '' },
      { title: 'Lockern', kind: 'regeneration', durationMin: 15, intensity: 2, equipment: [BODYWEIGHT], exercises: [{ name: 'Dehnen & Spaziergang', dose: '15 min' }], note: '' },
    ],
  },
};

/** Tage für Zusatzeinheiten: freie Tage (ein Ruhetag bleibt frei), danach Tage mit leichtem Training. */
function candidateDays(profile: FighterProfile): Weekday[] {
  const load = weekLoad(profile);
  const free = load.freeDays.slice(0, Math.max(0, load.freeDays.length - 1));
  const lightRegular = (['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'] as Weekday[]).filter(
    (d) => load.sessionsPerDay[d] === 1 && !load.hardDays.includes(d),
  );
  return [...free, ...lightRegular];
}

/** Beispielplan, der die Regeln aus dem Code einhält – nur für die Vorschau. */
export function demoTrainingPlan(profile: FighterProfile, todayIso: string): { plan: TrainingPlan; phases: TrainingPhase[] } {
  const phases = calcPhases(profile, todayIso);
  const days = candidateDays(profile);
  const fd = fightDays(profile);
  const plan: TrainingPlan = {
    phases: phases.map((p) => {
      const t = TEMPLATES[p.key];
      // In der Taper-Phase keine Einheit am Wochentag von Kampf und Wiegen.
      const phaseDays = p.key === 'taper' && fd ? days.filter((d) => d !== fd.fightDay && d !== fd.weighInDay) : days;
      const count = Math.min(p.limits.maxExtraSessionsPerWeek, t.sessions.length, phaseDays.length);
      return {
        phase: p.key,
        focus: t.focus,
        explanation: t.explanation,
        sessions: t.sessions.slice(0, count).map((s, i) => ({
          ...s,
          day: phaseDays[i],
          durationMin: Math.max(TRAINING.minDurationMin, Math.min(s.durationMin, p.limits.maxDurationMin)),
          intensity: Math.min(s.intensity, p.limits.maxIntensity),
        })),
      };
    }),
    injuryNote: profile.injuries.trim()
      ? 'Beispiel: Übungen mit Sprüngen und tiefen Kniebeugen wurden weggelassen oder durch knieschonende Varianten ersetzt.'
      : '',
    generalTips: ['Vorschau: Das ist ein Beispielplan, nicht von der KI erstellt.', '7–9 Stunden Schlaf pro Nacht'],
    wuensche_umgesetzt: (profile.wishes ?? '').trim() ? ['Beispiel: Zusatztraining zu Hause mit deiner Ausrüstung'] : [],
    wuensche_nicht_umgesetzt: [],
  };
  return { plan, phases };
}
