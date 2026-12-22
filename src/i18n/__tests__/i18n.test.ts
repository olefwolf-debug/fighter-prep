// Jeder sichtbare Text braucht eine englische und eine spanische Fassung. Der Test liest den Code und meldet, was fehlt.

import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

import * as ts from 'typescript';

import { deviceLanguage, daysText, LANGS, setLang, showDate, showDayMonth, t, translate, weeksText } from '@/i18n';
import { MESSAGES } from '@/i18n/messages';
import { EXERCISES } from '@/data/exercises';
import { FOODS } from '@/data/foods';

const SRC = join(__dirname, '..', '..');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return e.name === '__tests__' ? [] : sourceFiles(path);
    return /\.tsx?$/.test(e.name) && e.name !== 'messages.ts' ? [path] : [];
  });
}

/** Alle Texte in t('…') und msg('…') – auch in „Bedingung ? 'a' : 'b'“. */
function usedTexts(): { keys: Set<string>; templates: string[] } {
  const keys = new Set<string>();
  const templates: string[] = [];
  for (const file of sourceFiles(SRC)) {
    const code = readFileSync(file, 'utf8');
    if (!/\b(t|msg)\(/.test(code)) continue;
    const add = (n: ts.Node) => {
      if (ts.isStringLiteralLike(n)) keys.add(n.text);
      else if (ts.isConditionalExpression(n)) [n.whenTrue, n.whenFalse].forEach(add);
      else if (ts.isTemplateExpression(n)) templates.push(`${file}: ${n.getText()}`);
    };
    const visit = (n: ts.Node) => {
      if (ts.isCallExpression(n) && /^(t|msg)$/.test(n.expression.getText()) && n.arguments[0]) add(n.arguments[0]);
      ts.forEachChild(n, visit);
    };
    visit(ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS));
  }
  return { keys, templates };
}

const placeholders = (s: string) => [...new Set(s.match(/\{\d\}/g) ?? [])].sort().join();

describe('Übersetzungen', () => {
  const { keys, templates } = usedTexts();
  const library = [
    ...FOODS.map((f) => f.name),
    ...EXERCISES.flatMap((e) => [e.name_de, e.ausfuehrung, ...e.technik, ...(e.voraussetzung ? [e.voraussetzung] : [])]),
  ];

  it('findet die Texte im Code', () => {
    expect(keys.size).toBeGreaterThan(900);
    expect(templates).toEqual([]); // t(`…${x}…`) kann nicht übersetzt werden – Platzhalter {0} verwenden
  });

  it('jeder Text der Oberfläche ist übersetzt', () => {
    expect([...keys].filter((k) => !MESSAGES[k])).toEqual([]);
  });

  it('jedes Lebensmittel und jede Übung ist übersetzt', () => {
    expect(library.filter((k) => !MESSAGES[k])).toEqual([]);
  });

  it('keine Übersetzung ist übrig geblieben', () => {
    const used = new Set([...keys, ...library]);
    expect(Object.keys(MESSAGES).filter((k) => !used.has(k))).toEqual([]);
  });

  it('beide Fassungen sind gefüllt und haben dieselben Platzhalter', () => {
    const wrong = Object.entries(MESSAGES).filter(([de, texts]) => texts.length !== 2 || texts.some((s) => !s.trim() || placeholders(s) !== placeholders(de)));
    expect(wrong).toEqual([]);
  });

  it('keine deutschen Reste, Schreibweise von Prozent passt', () => {
    const entries = Object.entries(MESSAGES);
    expect(entries.filter(([, texts]) => texts.some((s) => /[äöß„]|\b(und|oder|nicht|bitte|Woche|Kampf|Uhr)\b/.test(s)))).toEqual([]);
    expect(entries.filter(([, [en]]) => /[\d}] %/.test(en))).toEqual([]);
    expect(entries.filter(([, [, es]]) => /[\d}]%/.test(es))).toEqual([]);
  });

  it('Namen der Übungen und Lebensmittel bleiben eindeutig', () => {
    for (const to of ['en', 'es'] as const) {
      for (const names of [FOODS.map((f) => f.name), EXERCISES.map((e) => e.name_de)]) {
        const out = names.map((n) => translate(to, n));
        expect(out.filter((n, i) => out.indexOf(n) !== i)).toEqual([]);
      }
    }
  });
});

describe('Sprache wählen', () => {
  afterEach(() => setLang('de'));

  it('Gerätesprache, sonst Englisch', () => {
    expect(['de-AT', 'es-MX', 'en-US', 'fr-FR'].map((l) => deviceLanguage(l))).toEqual(['de', 'es', 'en', 'en']);
    expect(LANGS.map((l) => l.code)).toEqual(['de', 'en', 'es']);
  });

  it('Ein- und Mehrzahl, Datum', () => {
    const out = LANGS.map(({ code }) => {
      setLang(code);
      return [weeksText(1), weeksText(3), daysText(1), daysText(5), showDate('2027-03-06'), showDayMonth('2027-03-06')];
    });
    expect(out).toEqual([
      ['1 Woche', '3 Wochen', '1 Tag', '5 Tage', '06.03.2027', '06.03.'],
      ['1 week', '3 weeks', '1 day', '5 days', '06/03/2027', '06/03'],
      ['1 semana', '3 semanas', '1 día', '5 días', '06/03/2027', '06/03'],
    ]);
  });

  it('unbekannter Text bleibt stehen (z. B. eigene Eingaben)', () => {
    setLang('en');
    expect(t('Mein eigener Text')).toBe('Mein eigener Text');
  });
});
