// Feste Texte zum Auffüllen nach dem Wiegen (nie von der KI). Getrennt vom Bildschirm, damit Tests sie prüfen können.

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';

import type { Refuel, RefuelMeal, RefuelPlan } from './refuel';

const R = WL.refuel;
const fmt = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 1 });
const litres = (ml: number) => `${(ml / 1000).toLocaleString('de-DE', { maximumFractionDigits: 2 })} Liter`;

export interface RefuelSection {
  title: string;
  lines: string[];
}

/** Uhrzeit auf 5 Minuten, z. B. „18:30 Uhr“ oder „am nächsten Tag 07:00 Uhr“. */
export function clockText(clock: number, hour: number): string {
  const min = Math.floor(((clock + hour) * 60) / 5 + 1e-6) * 5;
  const day = Math.floor(min / 1440);
  const two = (n: number) => String(n).padStart(2, '0');
  const time = `${two(Math.floor((min % 1440) / 60))}:${two(min % 60)} Uhr`;
  return day === 0 ? time : day === 1 ? `am nächsten Tag ${time}` : `${day} Tage später ${time}`;
}

/** „nach 30 Minuten“, „nach etwa 2,5 Stunden“ … – die Uhrzeit des Wiegens kennt die App nicht. */
export function whenText(m: Pick<RefuelMeal, 'hour' | 'afterSleep' | 'hoursBeforeFight'>, sleep: RefuelPlan['sleep'] = null, clock: number | null = null): string {
  if (clock !== null) return clockText(clock, m.hour);
  if (m.afterSleep) return 'nach dem Aufstehen';
  if (sleep && m.hour > sleep.to) {
    return m.hoursBeforeFight !== null ? `etwa ${fmt(m.hoursBeforeFight)} Stunden vor dem Kampf` : `${fmt(R.mealEveryHours)} Stunden später`;
  }
  if (m.hour < 1) return `nach ${Math.round(m.hour * 60)} Minuten`;
  return `nach etwa ${fmt(m.hour)} Stunden`;
}

export const EMERGENCY =
  'Geht es dir nach dem Trinken nicht besser, musst du dich immer wieder übergeben oder ist dir stark schwindlig: Kämpf nicht und hol ärztliche Hilfe. Bei Verwirrtheit, Lallen, Krampfanfall, Zusammenbruch oder Brustschmerzen: Notruf 112.';

export function refuelText(r: Refuel): { title: string; sections: RefuelSection[] } {
  if (r.kind === 'vorbei') {
    return { title: 'Dein Kampf ist vorbei', sections: [{ title: '', lines: ['Iss und trink wieder normal. Trag in der Übersicht ein neues Kampfdatum ein, wenn der nächste Kampf feststeht.'] }] };
  }
  if (r.kind === 'kurz') return { title: 'Wiegen und Kampf', sections: shortText(r) };
  return { title: 'Auffüllen nach dem Wiegen', sections: [...(r.weight === 'zu-niedrig' ? [TOO_LOW] : r.tooDry ? [tooDryText(r.plan)] : []), ...planText(r.plan)] };
}

function shortText(r: Extract<Refuel, { kind: 'kurz' }>): RefuelSection[] {
  const eat = [
    'Iss und trink normal und so, wie du es kennst. Über den Tag verteilt, nicht viel auf einmal.',
    'Gut passen zum Beispiel Reis, Kartoffeln, Nudeln, helles Brot oder Bananen. Heute nichts Neues ausprobieren.',
    lastHours(r.hours),
  ];
  if (r.reason === 'jugend') return [{ title: 'Bis zum Kampf', lines: eat }];
  if (r.reason === 'kein-cut') return [{ title: 'Bis zum Kampf', lines: ['Du brauchst keinen besonderen Plan zum Auffüllen.', ...eat] }];
  const why =
    r.reason === 'gesperrt'
      ? 'Für dich plant die App keinen Weightcut. Darum gibt es auch keinen Plan zum Auffüllen.'
      : 'Der App fehlen Angaben aus der Kampfwoche, oder sie konnte keinen Weightcut für dich planen. Darum kann sie keine genauen Mengen ausrechnen.';
  return [
    { title: 'Bis zum Kampf', lines: [why, ...eat] },
    {
      title: 'Hast du trotzdem Wasser verloren?',
      lines: [`Trink langsam und in kleinen Portionen, nie mehr als ${litres(R.maxDrinkMlPerHour)} in einer Stunde. Sag deinem Trainer Bescheid und lass dich ärztlich ansehen, bevor du kämpfst.`, EMERGENCY],
    },
  ];
}

function lastHours(hours: number): string {
  if (hours <= R.stopHoursBefore) return 'Bis zum Kampf ist kaum Zeit: nur noch kleine Schlucke trinken und nichts Großes mehr essen.';
  if (hours <= R.lastMealHoursBefore) return 'Vor dem Kampf nur noch eine Kleinigkeit essen. In der letzten Stunde nur kleine Schlucke trinken.';
  return `Die letzte richtige Mahlzeit etwa ${R.lastMealHoursBefore} Stunden vor dem Kampf, danach nur noch eine Kleinigkeit. In der letzten Stunde nur kleine Schlucke trinken.`;
}

/** Über implausibleLossPercent: Tippfehler oder Notfall. Darum nicht nur klein am Feld. */
const TOO_LOW: RefuelSection = {
  title: 'Achtung: Stimmt dein Gewicht?',
  lines: [
    `Nach dieser Zahl hast du in der Kampfwoche mehr als ${R.implausibleLossPercent} % deines Gewichts verloren.`,
    'Stimmt das wirklich, ist es gefährlich: Kämpf nicht und hol sofort ärztliche Hilfe.',
    'Hast du dich nur vertippt, ändere die Zahl oben. Der Plan unten rechnet so lange mit deinem Zielgewicht.',
  ],
};

/** Titel mit „Achtung“ zeigt der Bildschirm als Warnkasten. */
function tooDryText(p: RefuelPlan): RefuelSection {
  return {
    title: 'Achtung: Du hast viel Wasser verloren',
    lines: [
      `Du hast wahrscheinlich etwa ${litres(p.lostWaterMl)} Wasser verloren. Das ist mehr, als für dich sicher ist.`,
      'Sprich jetzt mit deinem Trainer und lass dich ärztlich ansehen, bevor du kämpfst. Ohne ärztliches OK kämpf nicht.',
      'Trink nach dem Plan unten. Versuch nicht, alles auf einmal nachzuholen.',
    ],
  };
}

/** Fehlertext unter dem Gewichtsfeld. */
export function weightError(r: Extract<Refuel, { kind: 'plan' }>): string | undefined {
  if (r.weight === 'zu-hoch') return `Zu Beginn der Kampfwoche hattest du ${fmt(r.plan.ceilingKg)} kg. Bitte prüf die Zahl. So lange rechnet die App mit deinem Zielgewicht.`;
  if (r.weight === 'zu-niedrig') return 'Bitte prüf die Zahl. Stimmt sie wirklich, hast du gefährlich viel verloren: Kämpf nicht und hol sofort ärztliche Hilfe.';
  return undefined;
}

function planText(p: RefuelPlan): RefuelSection[] {
  const cutKg = p.ceilingKg - p.weighInKg;
  const out: RefuelSection[] = [];
  out.push({
    title: 'Das Wichtigste',
    lines: [
      'Noch nicht gewogen? Dann nur kleine Schlucke trinken, aber nicht ganz damit aufhören. Der Plan beginnt erst nach dem Wiegen.',
      `Füll höchstens bis ${fmt(p.ceilingKg)} kg auf. Das war dein Gewicht zu Beginn der Kampfwoche. Mehr bringt nichts. Wieg dich zwischendurch. Bist du dort, trink nur noch nach Durst.`,
      'Gewicht zurück heißt nicht erholt. Auch wenn die Waage wieder stimmt, kann dein Körper am Kampftag noch zu trocken und müde sein.',
    ],
  });

  const honest: string[] = [];
  if (!p.waterFits) honest.push(`Die Zeit reicht nicht, um das verlorene Wasser sicher zu ersetzen. Eingeplant sind etwa ${litres(p.electrolyteMl)}, gut wären mindestens ${litres(p.lostWaterMl * R.replaceShare[0])}. Zwing dich nicht zu mehr.`);
  if (!p.carbsFit) honest.push(`Deine Energiespeicher werden bis zum Kampf nicht ganz voll. Eingeplant sind etwa ${p.carbsG} g Kohlenhydrate, gut wären mindestens ${p.carbsWantedG[0]} g. Zu viel auf einmal macht nur Bauchweh.`);
  if (honest.length) out.push({ title: 'Ehrlich gesagt: Es wird knapp', lines: [...honest, 'Du gehst also nicht ganz erholt in den Kampf. Sprich mit deinem Trainer darüber. Fühlst du dich schlecht, kämpf nicht.'] });

  const drink: string[] = [];
  if (p.drinks.length) {
    drink.push(`Direkt nach dem Wiegen: ${p.drinks[0].ml} ml Elektrolytlösung, langsam in kleinen Schlucken.`);
    if (p.drinks.length > 1) {
      const evening = p.sleep !== null && p.drinks[p.drinks.length - 1].hour >= p.sleep.to;
      drink.push(`Danach alle ${R.portionEveryMin} Minuten etwa ${R.portionMl[0]}–${R.portionTargetMl} ml, bis du insgesamt ${litres(p.electrolyteMl)} getrunken hast.${evening ? ' Schaffst du das nicht vor dem Schlafen, trink den Rest nach dem Aufstehen.' : ''}`);
    }
    drink.push(`Nie mehr als ${litres(R.maxDrinkMlPerHour)} in einer Stunde. Sehr viel auf einmal ist gefährlich und kommt oft wieder hoch.`);
    drink.push(`Nimm Elektrolyt-Pulver aus der Apotheke und rühr es genau nach Packung an, nie stärker. Auf der Packung sollten ${R.sodiumMmolPerL[0]}–${R.sodiumMmolPerL[1]} mmol Natrium pro Liter stehen (${fmt((R.sodiumMmolPerL[0] * R.sodiumMgPerMmol) / 1000)}–${fmt((R.sodiumMmolPerL[1] * R.sodiumMgPerMmol) / 1000)} g pro Liter).`);
    if (p.normalMl > 0) drink.push(`Danach normal weitertrinken: etwa ${litres(p.normalMl)}, ${span(p)} verteilt. Wasser reicht, wenn du dazu isst.`);
  } else {
    drink.push(`Du hast nach Plan kaum Wasser verloren. Trink normal: etwa ${litres(p.normalMl)}, ${span(p)} verteilt, höchstens ${R.portionMl[1]} ml auf einmal.`);
  }
  out.push({ title: 'Trinken', lines: drink });

  const eat = [`Insgesamt etwa ${p.carbsG} g Kohlenhydrate, höchstens ${R.carbsPerHourG} g pro Stunde. Wie das aussehen kann, steht unten.`];
  if (p.carbsG === 0) eat.splice(0, 1, 'Zum Essen ist keine Zeit mehr. Nimm höchstens eine Kleinigkeit, die du gut kennst.');
  eat.push('Wenig Fett, wenig Ballaststoffe, nicht scharf. Salz dein Essen normal. Nur Lebensmittel, die du gut verträgst.', lastHours(p.hours));
  out.push({ title: 'Essen', lines: eat });

  const more: string[] = [];
  if (p.sleep) more.push('Schlaf ist jetzt wichtiger als Essen und Trinken. Stell dir nachts keinen Wecker dafür.', p.weighInClock !== null ? `Eingeplant ist Schlaf ab etwa ${clockText(p.weighInClock, p.sleep.from)} bis ${clockText(p.weighInClock, p.sleep.to)}. Verschiebt sich das, verschieb die Mahlzeiten einfach mit.` : `Wann die Nacht kommt, hängt von deiner Wiegezeit ab. Bist du nach den ersten Mahlzeiten noch wach, iss einfach mit der nächsten weiter, etwa alle ${fmt(R.mealEveryHours)} Stunden.`);
  if (p.hours > R.planHours) more.push(`Der Plan gilt für die ersten ${R.planHours} Stunden. Danach iss und trink normal weiter bis zum Kampf.`);
  more.push('Keine Infusionen: Das ist meist Doping, und Trinken wirkt genauso gut.');
  if (cutKg > 0) more.push('Manche Verbände wiegen am Kampftag noch einmal. Frag vorher nach, wie viel du dann wiegen darfst, und füll nicht darüber auf.');
  more.push(EMERGENCY);
  out.push({ title: 'Gut zu wissen', lines: more });
  return out;
}

const span = (p: RefuelPlan) => (p.hours > R.planHours ? 'über die ersten 24 Stunden' : 'bis eine Stunde vor dem Kampf');
