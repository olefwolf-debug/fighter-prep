// Vorschau-Modus (GitHub Pages): Testdaten und ein Beispiel-Trainingsplan ohne KI und ohne Server.
// Aktiv nur, wenn die App mit EXPO_PUBLIC_VORSCHAU=1 gebaut wurde (npm run vorschau:bauen).

import { localIsoDate } from '@/lib/calendar';
import { formatGermanDate, validateDraft } from '@/lib/profile-validation';
import { exampleSessions } from '@/lib/training/example-plan';
import { calcPhases, type TrainingPhase } from '@/lib/training/phases';
import type { TrainingPlan } from '@/lib/training/plan-schema';
import { emptyDraft, newId, type FighterProfile, type ProfileDraft } from '@/types/profile';
import { msg, t } from '@/i18n';

export const IS_VORSCHAU = process.env.EXPO_PUBLIC_VORSCHAU === '1';

/** Erfundene Testperson – Kampf in 12 Wochen ab heute. */
export function demoDraft(today: Date = new Date()): ProfileDraft {
  const fight = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 84);
  return {
    ...emptyDraft(),
    sport: 'Boxen',
    fightDate: formatGermanDate(localIsoDate(fight)),
    fightTime: '20:00',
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
    injuries: t('Leichte Schmerzen im linken Knie'),
    nutritionWanted: true,
    diet: 'omnivor',
    intolerances: ['Laktose'],
    dislikes: 'Pilze',
    weightCutWanted: true,
    experience: 'fortgeschritten',
    wishes: t('Zusatztraining am liebsten zu Hause, kein Laufen bei Regen.'),
  };
}

export function demoProfile(today: Date = new Date()): { draft: ProfileDraft; profile: FighterProfile } {
  const draft = demoDraft(today);
  const { profile } = validateDraft(draft, today);
  if (!profile) throw new Error('Testdaten ungültig');
  return { draft, profile };
}

const TEMPLATES: Record<TrainingPhase['key'], { focus: string; explanation: string }> = {
  einstieg: {
    focus: msg('Behutsam wieder anfangen'),
    explanation: msg('Nach der Pause startest du mit wenig Umfang und lockerer Intensität. So gewöhnt sich dein Körper wieder an die Belastung.'),
  },
  belastung: {
    focus: msg('Allgemeine Form verbessern'),
    explanation: msg('Ohne Kampftermin trainierst du Kraft, Ausdauer und Beweglichkeit gleichmäßig. Nach drei Wochen folgt eine leichtere Woche.'),
  },
  entlastung: {
    focus: msg('Erholen, dann von vorn'),
    explanation: msg('In der Entlastungswoche trainierst du deutlich weniger. Danach beginnt der Zyklus wieder mit drei Belastungswochen.'),
  },
  aufbau: {
    focus: msg('Grundkraft und Grundlagenausdauer aufbauen'),
    explanation:
      msg('Kraft, Grundlagenausdauer und Prehab legen das Fundament. Die Einheiten liegen an Tagen ohne Sparring, damit du dort frisch bist.'),
  },
  spezifik: {
    focus: msg('Schnellkraft und Rundenrhythmus'),
    explanation: msg('Intervalle im Rundenrhythmus bereiten dich auf den Kampf vor. Die Kraft wird explosiver.'),
  },
  peak: {
    focus: msg('Schnell und scharf werden'),
    explanation: msg('Kurze, intensive Reize halten dich spritzig. Der Umfang sinkt schon etwas.'),
  },
  vortaper: {
    focus: msg('Weniger Umfang, gleiche Schärfe'),
    explanation: msg('Du trainierst deutlich weniger, aber die kurzen Reize bleiben schnell und hart. So wirst du frisch, ohne an Form zu verlieren.'),
  },
  taper: {
    focus: msg('Frisch in den Kampf gehen'),
    explanation: msg('Nur noch leichte Aktivierung. Dein Körper erholt sich und lädt die Energie für den Kampftag auf.'),
  },
};

/** Beispielplan, der die Regeln aus dem Code einhält – nur für die Vorschau. */
export function demoTrainingPlan(profile: FighterProfile, todayIso: string): { plan: TrainingPlan; phases: TrainingPhase[] } {
  const phases = calcPhases(profile, todayIso);
  const sessions = exampleSessions(profile, phases);
  const plan: TrainingPlan = {
    phases: phases.map((p) => ({
      phase: p.key,
      focus: TEMPLATES[p.key].focus,
      explanation: TEMPLATES[p.key].explanation,
      sessions: sessions[p.key] ?? [],
    })),
    injuryNote: profile.injuries.trim()
      ? msg('Beispiel: Übungen mit Sprüngen und tiefen Kniebeugen wurden weggelassen oder durch knieschonende Varianten ersetzt.')
      : '',
    generalTips: [msg('Vorschau: Das ist ein Beispielplan, nicht von der KI erstellt.'), msg('7–9 Stunden Schlaf pro Nacht')],
    wuensche_umgesetzt: (profile.wishes ?? '').trim() ? [msg('Beispiel: Zusatztraining zu Hause mit deiner Ausrüstung')] : [],
    wuensche_nicht_umgesetzt: [],
  };
  return { plan, phases };
}
