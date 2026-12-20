// Bereinigt Freitexte der Nutzer, bevor sie gespeichert oder an die KI gegeben werden.
// Teil des Schutzes gegen Manipulation (Prompt Injection) – läuft im Formular UND auf dem Server.

import { INPUT_LIMITS } from '@/config/input-limits';

/**
 * Unsichtbare bzw. steuernde Unicode-Zeichen: Steuerzeichen (außer Zeilenumbruch),
 * Formatzeichen (Zero-Width, Richtungswechsel), private Zeichen, Variations-Selektoren, Tag-Zeichen.
 */
const INVISIBLE = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\p{Cf}\p{Co}\uFE00-\uFE0F\u{E0000}-\u{E007F}\u{E0100}-\u{E01EF}]/gu;

/**
 * Macht einen Freitext ungefährlich:
 * - Unicode vereinheitlichen (NFKC: z. B. Vollbreiten-Buchstaben → normale)
 * - Steuerzeichen und unsichtbare Zeichen entfernen
 * - Zeilenumbrüche vereinheitlichen und begrenzen, Leerzeichen zusammenfassen
 * - auf `maxLength` Zeichen kürzen (nach Unicode-Zeichen, Emojis werden nicht zerschnitten)
 */
export function sanitizeFreeText(text: unknown, maxLength: number): string {
  if (typeof text !== 'string') return '';
  let s = text.normalize('NFKC').replace(/\r\n?/g, '\n').replace(/[\u2028\u2029]/g, '\n');
  s = s.replace(INVISIBLE, '');
  s = s.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n');
  // Höchstens maxLineBreaks Zeilenumbrüche – der Rest wird zu Leerzeichen.
  let breaks = 0;
  s = s.replace(/\n/g, () => (++breaks > INPUT_LIMITS.maxLineBreaks ? ' ' : '\n'));
  s = s.trim();
  const chars = Array.from(s);
  return chars.length > maxLength ? chars.slice(0, maxLength).join('').trim() : s;
}

/** Zeichenzahl so, wie sie der Nutzer sieht (Emojis zählen als 1). */
export const charCount = (text: string) => Array.from(text).length;

/**
 * Für den Prompt: bereinigen und spitze Klammern maskieren, damit ein Text
 * die Markierung (z. B. </nutzer_wuensche>) nicht schließen oder eigene Blöcke öffnen kann.
 */
export function promptSafe(text: string, maxLength = 2000): string {
  return sanitizeFreeText(text, maxLength).replace(/</g, '‹').replace(/>/g, '›');
}
