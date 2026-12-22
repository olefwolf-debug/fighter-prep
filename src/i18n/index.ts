// Sprachen der App. Der deutsche Text ist zugleich der Schlüssel; Englisch und Spanisch stehen in messages.ts.
// Auf dem Server bleibt immer Deutsch eingestellt (dort laufen Anfragen verschiedener Nutzer gleichzeitig).

import { MESSAGES } from './messages';

export type Lang = 'de' | 'en' | 'es';

export const LANGS: { code: Lang; name: string }[] = [
  { code: 'de', name: 'Deutsch' },
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
];

export const isLang = (v: unknown): v is Lang => v === 'de' || v === 'en' || v === 'es';

/** Sprache des Geräts – gibt es sie in der App nicht, Englisch. */
export function deviceLanguage(locale: string = Intl.DateTimeFormat().resolvedOptions().locale): Lang {
  const code = locale.slice(0, 2).toLowerCase();
  return isLang(code) ? code : 'en';
}

let current: Lang = 'de';

export const lang = (): Lang => current;
/** Nur über den LanguageProvider aufrufen – er baut danach alle Bildschirme neu auf. */
export const setLang = (next: Lang) => {
  current = next;
};

const INDEX: Record<Exclude<Lang, 'de'>, 0 | 1> = { en: 0, es: 1 };

/** Übersetzt einen deutschen Text. {0}, {1} … werden durch die Werte ersetzt. Fehlt eine Übersetzung, bleibt der Text deutsch. */
export function t(text: string, ...values: (string | number)[]): string {
  return translate(current, text, ...values);
}

export function translate(to: Lang, text: string, ...values: (string | number)[]): string {
  const found = to === 'de' ? text : (MESSAGES[text]?.[INDEX[to]] ?? text);
  return values.length === 0 ? found : found.replace(/\{(\d)\}/g, (all, i) => (values[Number(i)] === undefined ? all : String(values[Number(i)])));
}

const LOCALES: Record<Lang, string> = { de: 'de-DE', en: 'en-GB', es: 'es-ES' };

/** Zahl in der Schreibweise der Sprache (2.497,5 bzw. 2,497.5). */
export const num = (n: number, options?: Intl.NumberFormatOptions): string => n.toLocaleString(LOCALES[current], options);

/** Datum zum Anzeigen: 22.12.2026 bzw. 22/12/2026. Für Eingabefelder weiter formatGermanDate verwenden. */
export function showDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return current === 'de' ? `${d}.${m}.${y}` : `${d}/${m}/${y}`;
}

/** Datum ohne Jahr: 22.12. bzw. 22/12. */
export function showDayMonth(iso: string): string {
  const [, m, d] = iso.slice(0, 10).split('-');
  return current === 'de' ? `${d}.${m}.` : `${d}/${m}`;
}

/** Kommazahl für Eingabefelder: „72,5“, auf Englisch „72.5“ (gelesen wird immer beides). */
export const decimal = (n: number): string => (current === 'en' ? String(n) : String(n).replace('.', ','));

/** „1 Woche“, „3 Wochen“ */
export const weeksText = (n: number): string => (n === 1 ? t('1 Woche') : t('{0} Wochen', n));
/** „1 Tag“, „5 Tage“ */
export const daysText = (n: number): string => (n === 1 ? t('1 Tag') : t('{0} Tage', n));

/**
 * Markiert feste deutsche Texte in Listen und Konstanten, die erst beim Anzeigen mit t(...) übersetzt werden.
 * So findet der Test sie und meldet, wenn eine Übersetzung fehlt.
 */
export const msg = <T extends string>(text: T): T => text;
