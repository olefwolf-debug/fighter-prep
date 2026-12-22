// Sprache der KI-Texte. Regeln, Datenblöcke und Prüfungen bleiben deutsch; nur die Texte für den Nutzer wechseln.
// Für Deutsch wird nichts angehängt – die Anweisungen bleiben dann genau wie bisher.

import { NUTRITION_PLAN } from '@/config/safety-config';
import type { Lang } from '@/i18n';

const LANGUAGES: Record<Exclude<Lang, 'de'>, { name: string; terms: string }> = {
  en: {
    name: 'Englisch (britische Schreibweise)',
    terms: 'Zusatzeinheit = extra session, Vereinstraining = club training, Wiegen = weigh-in, Gewicht machen = weight cut',
  },
  es: {
    name: 'Spanisch (Spanien, Anrede „tú“)',
    terms: 'Zusatzeinheit = sesión adicional, Vereinstraining = entrenamiento del club, Wiegen = pesaje, Gewicht machen = corte de peso, Kräutertee = té de hierbas (nicht „infusión“)',
  },
};

export function languageBlock(language: Lang = 'de'): string {
  if (language === 'de') return '';
  const l = LANGUAGES[language];
  return `

<ausgabesprache>
Schreibe alle Texte für den Kämpfer auf ${l.name}: natürlich formuliert, wie ein Muttersprachler es sagen würde, nicht wörtlich aus dem Deutschen übersetzt. Kein deutsches Wort in diesen Texten.
Feste Begriffe: ${l.terms}.
Unverändert (wörtlich wie vorgegeben) bleiben: alle IDs und Feldnamen, Tage, Methoden, die Ausrüstung in equipment und der name „${NUTRITION_PLAN.quickCarbs.mealName}“.
Verbotene Methoden und Maximaltests auch in dieser Sprache nie erwähnen, auch nicht verneint.
</ausgabesprache>`;
}
