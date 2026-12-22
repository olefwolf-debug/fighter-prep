// Feste Hinweise vom Code (nicht von der KI) je nach Ernährungsform.
// Keine Produkt- oder Präparat-Empfehlung – nur der Hinweis, es fachlich abzuklären (Entscheidung Ole, 21.12.2026).

import type { FighterProfile } from '@/types/profile';
import { t } from '@/i18n';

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
