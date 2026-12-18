// Prüft Texte (später: KI-Ausgaben) auf verbotene Methoden wie Diuretika oder Erbrechen.

import { SAFETY } from '@/config/safety-config';

/** Gibt alle gefundenen verbotenen Begriffe zurück (leer = unbedenklich). */
export function findForbiddenTerms(text: string): string[] {
  const lower = text.toLowerCase();
  return SAFETY.forbiddenTerms.filter((term) => lower.includes(term));
}
