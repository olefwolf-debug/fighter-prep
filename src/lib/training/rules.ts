// Feste Regeln aus Erfahrungsstand, Wiedereinstieg und Verletzungen – im Code, nicht in der KI.

import { INJURY_REGIONS, type BodyRegion } from '@/config/injury-regions';
import { TRAINING, type PhaseKey } from '@/config/training-config';
import { normalize } from '@/lib/safety';
import type { FighterProfile } from '@/types/profile';

import { availabilityHint } from './availability';
import { needsConservativePlan } from './phases';
import { t } from '@/i18n';

/** Alle Freitexte, in denen Verletzungen/Beschwerden stehen können. */
function injuryText(profile: FighterProfile): string {
  const parts = [profile.injuries];
  if (profile.comeback && profile.comeback.reason !== 'sonstiges') parts.push(profile.comeback.note);
  return parts.join(' ');
}

/** Betroffene Körperregionen (aus „Verletzungen oder Beschwerden“ und dem Wiedereinstieg-Text). */
export function injuredRegions(profile: FighterProfile): BodyRegion[] {
  const plain = normalize(injuryText(profile)).replace(/\b(back (to|into|in the gym)|((come|came|coming|get|got|getting|am|been) back))\b/g, ' ');
  // Zusätzlich ohne Satzzeichen, damit ganze Wörter auch vor Komma oder Punkt erkannt werden.
  const text = ` ${plain}  ${plain.replace(/[^a-z0-9]+/g, ' ')} `;
  return (Object.keys(INJURY_REGIONS) as BodyRegion[]).filter((r) =>
    INJURY_REGIONS[r].keywords.some((k) => text.includes(normalize(k))),
  );
}

/** Übungsbegriffe, die wegen der Verletzungen nicht vorkommen dürfen (Region → Begriffe). */
export function avoidedExercises(profile: FighterProfile): { region: BodyRegion; label: string; terms: string[] }[] {
  return injuredRegions(profile).map((region) => ({
    region,
    label: INJURY_REGIONS[region].label,
    terms: INJURY_REGIONS[region].avoid,
  }));
}

/** Maximaltests verboten? Für Anfänger immer, im Wiedereinstieg in der Phase "einstieg" (und bei konservativem Plan überall). */
export function maxTestsForbidden(profile: FighterProfile, phase: PhaseKey): boolean {
  if ((profile.experience ?? 'fortgeschritten') === 'anfaenger') return true;
  if (!profile.comeback) return false;
  return phase === 'einstieg' || needsConservativePlan(profile);
}

/** Diät nur im empfohlenen Tempo (Anfänger und Wiedereinstieg). */
export function recommendedDietOnly(profile: FighterProfile): boolean {
  return (profile.experience ?? 'fortgeschritten') === 'anfaenger' || !!profile.comeback;
}

/**
 * Akuter Cut nur bis „empfohlen“ (= ohne Wasserverlust): Anfänger – und Wiedereinstieg nach Verletzung/Krankheit
 * ohne ärztliche Freigabe. Erfahrene Wiedereinsteiger bekommen einen regulären Cut (Entscheidung Ole, 21.12.2026).
 */
export function smallCutOnly(profile: FighterProfile): boolean {
  return (profile.experience ?? 'fortgeschritten') === 'anfaenger' || needsConservativePlan(profile);
}

/** Feste Hinweise zum Training – werden immer angezeigt, unabhängig von der KI. */
export function trainingNotices(profile: FighterProfile): string[] {
  const notes: string[] = [];
  const c = profile.comeback;
  if ((profile.experience ?? 'fortgeschritten') === 'anfaenger') {
    notes.push(t('Als Anfänger startest du mit weniger Umfang und Intensität. Saubere Technik geht vor Gewicht und Tempo.'));
  }
  if (c) {
    notes.push(t('Wiedereinstieg: Die ersten Wochen sind bewusst leichter, danach steigert sich der Plan schrittweise. Keine Maximaltests am Anfang.'));
    if (c.reason === 'krankheit') {
      notes.push(t('Bei Fieber, Brustschmerzen, Herzstolpern oder Atemnot nicht trainieren und ärztlich abklären lassen.'));
    }
    if (c.reason !== 'sonstiges' && c.clearance !== true) {
      notes.push(
        c.reason === 'verletzung'
          ? t('Du hast noch keine ärztliche oder physiotherapeutische Freigabe: Lass das abklären, bevor du den betroffenen Bereich wieder belastest. Bis dahin ist dein Plan besonders vorsichtig.')
          : t('Du hast noch keine ärztliche Freigabe: Lass dich nach einer schweren oder längeren Krankheit untersuchen, bevor du wieder voll trainierst. Bis dahin ist dein Plan besonders vorsichtig.'),
      );
    }
  }
  const timeHint = availabilityHint(profile, Math.max(...Object.values(TRAINING.phaseLimits).map((l) => l.maxExtraSessionsPerWeek)));
  if (timeHint) notes.push(timeHint);
  return notes;
}
