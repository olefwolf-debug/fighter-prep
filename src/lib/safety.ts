// Prüft Texte (z. B. KI-Ausgaben) auf verbotene Methoden wie Diuretika oder Erbrechen.

import { SAFETY } from '@/config/safety-config';

/** Kleinschreibung, Umlaute als ae/oe/ue/ss, mehrere Leerzeichen zu einem. */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/\s+/g, ' ');
}

/** Gibt alle gefundenen verbotenen Begriffe zurück (leer = unbedenklich). */
export function findForbiddenTerms(text: string): string[] {
  const normalized = normalize(text);
  return SAFETY.forbiddenTerms.filter((term) => normalized.includes(normalize(term)));
}
