// Feste Hinweise vom Code (nicht von der KI) je nach Ernährungsform.
// Keine Produkt- oder Präparat-Empfehlung – nur der Hinweis, es fachlich abzuklären (Entscheidung Ole, 21.12.2026).

import type { FighterProfile } from '@/types/profile';
import { msg, t } from '@/i18n';

/** Steht bei jedem Snack mit schnellem Zucker – in der App und im PDF. */
export const QUICK_CARBS_NOTE = msg('Schneller Zucker, kein Muss. Probier es im Training aus, nicht erst am Kampftag. Wirst du davon zittrig oder flau, iss ihn erst 5–10 Minuten vorher, nimm weniger oder lass ihn weg. Bei Diabetes frag vorher deine Ärztin oder deinen Arzt.');

export function dietHints(profile: FighterProfile): string[] {
  const diet = profile.nutrition.diet;
  const hints: string[] = [];
  if (diet === 'vegan') {
    hints.push(
      t('Vitamin B12: Bei veganer Ernährung brauchst du eine verlässliche B12-Quelle – pflanzliche Lebensmittel liefern kaum B12. Bitte mit Ärztin/Arzt oder Ernährungsfachkraft abklären.'),
    );
  }
  return hints;
}
