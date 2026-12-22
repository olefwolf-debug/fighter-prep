// Feste Texte zum Auffüllen nach dem Wiegen (nie von der KI). Getrennt vom Bildschirm, damit Tests sie prüfen können.

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';

import type { Refuel, RefuelMeal, RefuelPlan } from './refuel';
import { msg, num, t } from '@/i18n';

const R = WL.refuel;
const fmt = (n: number) => num(n, { maximumFractionDigits: 1 });
const litres = (ml: number) => t('{0} Liter', num(ml / 1000, { maximumFractionDigits: 2 }));

export interface RefuelSection {
  title: string;
  lines: string[];
  /** Gelber Warnkasten. */
  warn?: boolean;
}

/** Uhrzeit auf 5 Minuten, z. B. „18:30 Uhr“ oder „am nächsten Tag 07:00 Uhr“. */
export function clockText(clock: number, hour: number): string {
  const min = Math.floor(((clock + hour) * 60) / 5 + 1e-6) * 5;
  const day = Math.floor(min / 1440);
  const two = (n: number) => String(n).padStart(2, '0');
  const time = t('{0}:{1} Uhr', two(Math.floor((min % 1440) / 60)), two(min % 60));
  return day === 0 ? time : day === 1 ? t('am nächsten Tag {0}', time) : t('{0} Tage später {1}', day, time);
}

/** „nach 30 Minuten“, „nach etwa 2,5 Stunden“ … – die Uhrzeit des Wiegens kennt die App nicht. */
export function whenText(m: Pick<RefuelMeal, 'hour' | 'afterSleep' | 'hoursBeforeFight'>, sleep: RefuelPlan['sleep'] = null, clock: number | null = null): string {
  if (clock !== null) return clockText(clock, m.hour);
  if (m.afterSleep) return t('nach dem Aufstehen');
  if (sleep && m.hour > sleep.to) {
    return m.hoursBeforeFight !== null ? t('etwa {0} Stunden vor dem Kampf', fmt(m.hoursBeforeFight)) : t('{0} Stunden später', fmt(R.mealEveryHours));
  }
  if (m.hour < 1) return t('nach {0} Minuten', Math.round(m.hour * 60));
  return t('nach etwa {0} Stunden', fmt(m.hour));
}

export const EMERGENCY =
  msg('Geht es dir nach dem Trinken nicht besser, musst du dich immer wieder übergeben oder ist dir stark schwindlig: Kämpf nicht und hol ärztliche Hilfe. Bei Verwirrtheit, Lallen, Krampfanfall, Zusammenbruch oder Brustschmerzen: Notruf 112.');

export function refuelText(r: Refuel): { title: string; sections: RefuelSection[] } {
  if (r.kind === 'vorbei') {
    return { title: t('Dein Kampf ist vorbei'), sections: [{ title: '', lines: [t('Iss und trink wieder normal. Trag unter „Daten“ ein neues Kampfdatum ein, wenn der nächste Kampf feststeht.')] }] };
  }
  if (r.kind === 'kurz') return { title: t('Wiegen und Kampf'), sections: shortText(r) };
  return { title: t('Auffüllen nach dem Wiegen'), sections: [...(r.weight === 'zu-niedrig' ? [tooLowText()] : r.tooDry ? [tooDryText(r.plan)] : []), ...planText(r.plan)] };
}

function shortText(r: Extract<Refuel, { kind: 'kurz' }>): RefuelSection[] {
  const eat = [
    t('Iss und trink normal und so, wie du es kennst. Über den Tag verteilt, nicht viel auf einmal.'),
    t('Gut passen zum Beispiel Reis, Kartoffeln, Nudeln, helles Brot oder Bananen. Heute nichts Neues ausprobieren.'),
    lastHours(r.hours),
  ];
  if (r.reason === 'jugend') return [{ title: t('Bis zum Kampf'), lines: eat }];
  if (r.reason === 'kein-cut') return [{ title: t('Bis zum Kampf'), lines: [t('Du brauchst keinen besonderen Plan zum Auffüllen.'), ...eat] }];
  const why =
    r.reason === 'gesperrt'
      ? t('Für dich plant die App keinen Weightcut. Darum gibt es auch keinen Plan zum Auffüllen.')
      : t('Der App fehlen Angaben aus der Kampfwoche, oder sie konnte keinen Weightcut für dich planen. Darum kann sie keine genauen Mengen ausrechnen.');
  return [
    { title: t('Bis zum Kampf'), lines: [why, ...eat] },
    {
      title: t('Hast du trotzdem Wasser verloren?'),
      lines: [t('Trink langsam und in kleinen Portionen, nie mehr als {0} in einer Stunde. Sag deinem Trainer Bescheid und lass dich ärztlich ansehen, bevor du kämpfst.', litres(R.maxDrinkMlPerHour)), EMERGENCY],
    },
  ];
}

function lastHours(hours: number): string {
  if (hours <= R.stopHoursBefore) return t('Bis zum Kampf ist kaum Zeit: nur noch kleine Schlucke trinken und nichts Großes mehr essen.');
  if (hours <= R.lastMealHoursBefore) return t('Vor dem Kampf nur noch eine Kleinigkeit essen. In der letzten Stunde nur kleine Schlucke trinken.');
  return t('Die letzte richtige Mahlzeit etwa {0} Stunden vor dem Kampf, danach nur noch eine Kleinigkeit. In der letzten Stunde nur kleine Schlucke trinken.', R.lastMealHoursBefore);
}

/** Über implausibleLossPercent: Tippfehler oder Notfall. Darum nicht nur klein am Feld. */
const tooLowText = (): RefuelSection => ({
  title: t('Achtung: Stimmt dein Gewicht?'),
  warn: true,
  lines: [
    t('Nach dieser Zahl hast du in der Kampfwoche mehr als {0} % deines Gewichts verloren.', R.implausibleLossPercent),
    t('Stimmt das wirklich, ist es gefährlich: Kämpf nicht und hol sofort ärztliche Hilfe.'),
    t('Hast du dich nur vertippt, ändere die Zahl oben. Der Plan unten rechnet so lange mit deinem Zielgewicht.'),
  ],
});

function tooDryText(p: RefuelPlan): RefuelSection {
  return {
    title: t('Achtung: Du hast viel Wasser verloren'),
    warn: true,
    lines: [
      t('Du hast wahrscheinlich etwa {0} Wasser verloren. Das ist mehr, als für dich sicher ist.', litres(p.lostWaterMl)),
      t('Sprich jetzt mit deinem Trainer und lass dich ärztlich ansehen, bevor du kämpfst. Ohne ärztliches OK kämpf nicht.'),
      t('Trink nach dem Plan unten. Versuch nicht, alles auf einmal nachzuholen.'),
    ],
  };
}

/** Fehlertext unter dem Gewichtsfeld. */
export function weightError(r: Extract<Refuel, { kind: 'plan' }>): string | undefined {
  if (r.weight === 'zu-hoch') return t('Zu Beginn der Kampfwoche hattest du {0} kg. Bitte prüf die Zahl. So lange rechnet die App mit deinem Zielgewicht.', fmt(r.plan.ceilingKg));
  if (r.weight === 'zu-niedrig') return t('Bitte prüf die Zahl. Stimmt sie wirklich, hast du gefährlich viel verloren: Kämpf nicht und hol sofort ärztliche Hilfe.');
  return undefined;
}

function planText(p: RefuelPlan): RefuelSection[] {
  const cutKg = p.ceilingKg - p.weighInKg;
  const out: RefuelSection[] = [];
  out.push({
    title: t('Das Wichtigste'),
    lines: [
      t('Noch nicht gewogen? Dann nur kleine Schlucke trinken, aber nicht ganz damit aufhören. Der Plan beginnt erst nach dem Wiegen.'),
      t('Füll höchstens bis {0} kg auf. Das war dein Gewicht zu Beginn der Kampfwoche. Mehr bringt nichts. Wieg dich zwischendurch. Bist du dort, trink nur noch nach Durst.', fmt(p.ceilingKg)),
      t('Gewicht zurück heißt nicht erholt. Auch wenn die Waage wieder stimmt, kann dein Körper am Kampftag noch zu trocken und müde sein.'),
    ],
  });

  const honest: string[] = [];
  if (!p.waterFits) honest.push(t('Die Zeit reicht nicht, um das verlorene Wasser sicher zu ersetzen. Eingeplant sind etwa {0}, gut wären mindestens {1}. Zwing dich nicht zu mehr.', litres(p.electrolyteMl), litres(p.lostWaterMl * R.replaceShare[0])));
  if (!p.carbsFit) honest.push(t('Deine Energiespeicher werden bis zum Kampf nicht ganz voll. Eingeplant sind etwa {0} g Kohlenhydrate, gut wären mindestens {1} g. Zu viel auf einmal macht nur Bauchweh.', p.carbsG, p.carbsWantedG[0]));
  if (honest.length) out.push({ title: t('Ehrlich gesagt: Es wird knapp'), warn: true, lines: [...honest, t('Du gehst also nicht ganz erholt in den Kampf. Sprich mit deinem Trainer darüber. Fühlst du dich schlecht, kämpf nicht.')] });

  const drink: string[] = [];
  if (p.drinks.length) {
    drink.push(t('Direkt nach dem Wiegen: {0} ml Elektrolytlösung, langsam in kleinen Schlucken.', p.drinks[0].ml));
    if (p.drinks.length > 1) {
      const evening = p.sleep !== null && p.drinks[p.drinks.length - 1].hour >= p.sleep.to;
      drink.push(t('Danach alle {0} Minuten etwa {1}–{2} ml, bis du insgesamt {3} getrunken hast.', R.portionEveryMin, R.portionMl[0], R.portionTargetMl, litres(p.electrolyteMl)) + (evening ? ` ${t('Schaffst du das nicht vor dem Schlafen, trink den Rest nach dem Aufstehen.')}` : ''));
    }
    drink.push(t('Nie mehr als {0} in einer Stunde. Sehr viel auf einmal ist gefährlich und kommt oft wieder hoch.', litres(R.maxDrinkMlPerHour)));
    drink.push(t('Nimm Elektrolyt-Pulver aus der Apotheke und rühr es genau nach Packung an, nie stärker. Auf der Packung sollten {0}–{1} mmol Natrium pro Liter stehen ({2}–{3} g pro Liter).', R.sodiumMmolPerL[0], R.sodiumMmolPerL[1], fmt((R.sodiumMmolPerL[0] * R.sodiumMgPerMmol) / 1000), fmt((R.sodiumMmolPerL[1] * R.sodiumMgPerMmol) / 1000)));
    if (p.normalMl > 0) drink.push(t('Danach normal weitertrinken: etwa {0}, {1} verteilt. Wasser reicht, wenn du dazu isst.', litres(p.normalMl), span(p)));
  } else {
    drink.push(t('Du hast nach Plan kaum Wasser verloren. Trink normal: etwa {0}, {1} verteilt, höchstens {2} ml auf einmal.', litres(p.normalMl), span(p), R.portionMl[1]));
  }
  out.push({ title: t('Trinken'), lines: drink });

  const eat = [t('Insgesamt etwa {0} g Kohlenhydrate, höchstens {1} g pro Stunde. Wie das aussehen kann, steht unten.', p.carbsG, R.carbsPerHourG)];
  if (p.carbsG === 0) eat.splice(0, 1, t('Zum Essen ist keine Zeit mehr. Nimm höchstens eine Kleinigkeit, die du gut kennst.'));
  eat.push(t('Wenig Fett, wenig Ballaststoffe, nicht scharf. Salz dein Essen normal. Nur Lebensmittel, die du gut verträgst.'), lastHours(p.hours));
  out.push({ title: t('Essen'), lines: eat });

  const more: string[] = [];
  if (p.sleep) more.push(t('Schlaf ist jetzt wichtiger als Essen und Trinken. Stell dir nachts keinen Wecker dafür.'), p.weighInClock !== null ? t('Eingeplant ist Schlaf ab etwa {0} bis {1}. Verschiebt sich das, verschieb die Mahlzeiten einfach mit.', clockText(p.weighInClock, p.sleep.from), clockText(p.weighInClock, p.sleep.to)) : t('Wann die Nacht kommt, hängt von deiner Wiegezeit ab. Bist du nach den ersten Mahlzeiten noch wach, iss einfach mit der nächsten weiter, etwa alle {0} Stunden.', fmt(R.mealEveryHours)));
  if (p.hours > R.planHours) more.push(t('Der Plan gilt für die ersten {0} Stunden. Danach iss und trink normal weiter bis zum Kampf.', R.planHours));
  more.push(t('Keine Infusionen: Das ist meist Doping, und Trinken wirkt genauso gut.'));
  if (cutKg > 0) more.push(t('Manche Verbände wiegen am Kampftag noch einmal. Frag vorher nach, wie viel du dann wiegen darfst, und füll nicht darüber auf.'));
  more.push(EMERGENCY);
  out.push({ title: t('Gut zu wissen'), lines: more });
  return out;
}

const span = (p: RefuelPlan) => (p.hours > R.planHours ? t('über die ersten 24 Stunden') : t('bis eine Stunde vor dem Kampf'));
