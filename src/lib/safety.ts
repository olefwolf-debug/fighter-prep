// Prüft Texte (z. B. KI-Ausgaben) auf verbotene Methoden wie Diuretika oder Erbrechen.

import { SAFETY } from '@/config/safety-config';

/** Kleinschreibung, Umlaute als ae/oe/ue/ss, andere Akzente weg (diurético → diuretico), mehrere Leerzeichen zu einem. */
export function normalize(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

/** Gibt alle gefundenen verbotenen Begriffe zurück (leer = unbedenklich). */
export function findForbiddenTerms(text: string): string[] {
  return findTerms(text, SAFETY.forbiddenTerms);
}

/** Findet Begriffe aus einer Liste im Text (gleiche Normalisierung wie bei verbotenen Begriffen). */
export function findTerms(text: string, terms: readonly string[]): string[] {
  const normalized = normalize(text);
  // Begriffe mit Leerzeichen am Rand (z. B. ' spit ') meinen ganze Wörter – auch am Anfang, am Ende und vor Satzzeichen.
  const words = ` ${normalized.replace(/[^a-z0-9]+/g, ' ')} `;
  return terms.filter((term) => {
    const wanted = normalize(term);
    return normalized.includes(wanted) || (wanted !== wanted.trim() && words.includes(wanted));
  });
}
