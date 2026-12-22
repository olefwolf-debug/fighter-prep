// Feste Texte zur Weightcut-Anleitung und zu Sauna/Bad (nie von der KI). Schritt 6.5.
// Getrennt von den Bildschirmen, damit Tests sie prüfen können. Zahlen kommen aus der Konfiguration.

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { smallCutOnly } from '@/lib/training/rules';
import type { FighterProfile } from '@/types/profile';

import type { HeatBlock, HeatDone, HeatMethod, HeatPlan } from './heat';

const H = WL.heat;
const F = WL.fightWeekFood;
const kg1 = (n: number) => `${n.toLocaleString('de-DE', { maximumFractionDigits: 1 })} kg`;

export interface GuideSection {
  title: string;
  lines: string[];
  /** Gelber Warnkasten. */
  warn?: boolean;
}

export const STOP_SIGNS =
  'Dir ist schwindlig oder übel, du hast Kopfschmerzen, Herzrasen oder Muskelkrämpfe, dir wird kalt trotz Hitze, du schwitzt plötzlich nicht mehr oder es kommt kaum noch Urin.';
export const CALL_112 =
  'Notruf 112, wenn jemand verwirrt ist, lallt, zusammenbricht, krampft, Brustschmerzen hat oder sehr dunklen, colafarbenen Urin hat. Bei Verdacht auf Hitzschlag: 112 rufen und sofort mit kaltem Wasser am ganzen Körper kühlen. Nicht erst auf den Rettungswagen warten.';

/** „Mir geht es nicht gut“: Reihenfolge der ersten Hilfe. */
export const FIRST_AID: string[] = [
  'Sofort raus aus der Hitze. Lass dir beim Aufstehen und Aussteigen helfen. Bleib nicht allein.',
  'Leg dich an einen kühlen Ort und leg die Beine hoch. Zieh warme Kleidung aus.',
  'Kühl dich mit kalten, nassen Tüchern an Kopf, Hals und Körper.',
  'Trink in kleinen Schlucken Wasser oder Elektrolytlösung, wenn du wach bist und dich nicht übergibst.',
  'Ist jemand bewusstlos: 112 rufen und nichts zu trinken geben. Atmet die Person normal, in die stabile Seitenlage legen. Atmet sie nicht normal: Herzdruckmassage.',
  'Geht es dir nach 15 Minuten nicht deutlich besser, hol ärztliche Hilfe.',
];

export const HEAT_CONFIRM: string[] = [
  'Eine Fachperson ist die ganze Zeit bei mir und hat ein Telefon dabei: jemand mit medizinischer Ausbildung oder eine Ernährungsfachkraft, die Weightcuts betreut. Ein Trainingspartner allein reicht nicht.',
  'Ich fühle mich heute gesund: kein Fieber, kein Infekt, kein Durchfall, kein Schwindel.',
  'Ich habe heute und gestern keinen Alkohol getrunken.',
  'Ich habe heute nicht hart trainiert.',
  'Ich habe schon einmal einen Weightcut gemacht.',
];

export const METHOD_LABEL: Record<HeatMethod, string> = { sauna: 'Trockene Sauna', bad: 'Heißes Bad' };

/** Ablauf für einen Durchgang. */
export function methodLines(method: HeatMethod, rounds: number): string[] {
  const often = rounds === 1 ? 'Nur 1 Durchgang.' : `Höchstens ${rounds} Durchgänge.`;
  const own =
    method === 'sauna'
      ? [
          `Höchstens ${H.sauna.maxTempC} °C, trockene Hitze. Keine Aufgüsse.`,
          `Pro Durchgang höchstens ${H.sauna.minutes} Minuten. ${often}`,
          `Danach mindestens ${H.sauna.pauseMin} Minuten raus aus der Wärme.`,
          'Setz dich oder leg dich auf die untere Bank. Steh langsam auf.',
        ]
      : [
          `Wasser zwischen ${H.bad.tempC[0]} und ${H.bad.tempC[1]} °C. Miss mit einem Thermometer und lass nie heißeres Wasser nachlaufen. Salz bringt nichts extra.`,
          `Pro Durchgang höchstens ${H.bad.minutes} Minuten. ${often}`,
          `Danach mindestens ${H.bad.pauseMin} Minuten raus aus der Wärme. Nicht in Decken oder Folie einwickeln.`,
          'Der Kopf bleibt immer über Wasser. Die Fachperson sitzt daneben und hilft dir beim Aufstehen.',
        ];
  return [
    ...own,
    'Fang nicht direkt vor dem Schlafen an.',
    'Trink in den Pausen kleine Schlucke. Deine Trinkmenge für heute bleibt gleich.',
    'Schließ die Tür nicht ab. Trockne dich nach jedem Durchgang ab und wieg dich.',
    'Früher aufhören ist immer richtig. Halte nie durch, um Zeit oder Gewicht zu schaffen.',
  ];
}

export const BLOCK_TEXT: Record<HeatBlock, string> = {
  jugend: 'Weightcut-Pläne gibt es erst ab 18.',
  anfaenger: 'Für dich plant die App nur einen kleinen Weightcut ohne Schwitzen. Sauna und heißes Bad gehören nicht dazu, weil dein Körper den Wasserverlust noch nicht kennt oder sich erst wieder erholen muss.',
  'zu-wenig-zeit': `Zwischen Wiegen und Kampf liegen weniger als ${H.minRecoveryHours} Stunden. Das ist zu kurz, um das verlorene Wasser wieder aufzufüllen. Darum gibt es für dich keine Sauna und kein heißes Bad.`,
  'kein-cut': 'Die App hat gerade keinen Weightcut für dich freigegeben. Im Ernährungsplan steht, was fehlt oder warum. Geh bis dahin nicht zum Schwitzen in die Sauna oder ins heiße Bad.',
  'nicht-noetig': 'Du brauchst kein Schwitzen, um dein Ziel zu erreichen. Lass Sauna und heißes Bad weg: Unnötiger Wasserverlust macht dich nur schwächer.',
  'zu-wenig': 'Durch Schwitzen fehlt nur noch sehr wenig. Dafür lohnt sich das Risiko von Sauna oder heißem Bad nicht. Lockere Bewegung reicht. Mach auch das nicht allein.',
  'noch-nicht': 'Dafür ist es noch zu früh. Sauna oder heißes Bad kommen höchstens am letzten Tag vor dem Wiegen dran, wenn dann noch Gewicht fehlt.',
  'gewicht-heute': 'Trag zuerst dein Gewicht von heute Morgen ins Tagebuch ein. Dann prüft die App, ob der Cut noch sicher ist.',
};

export function doneText(reason: HeatDone, method: HeatMethod, plan: HeatPlan, openKg: number): GuideSection {
  const after = 'Bleib raus aus der Wärme und ruh dich aus. Trink bis zum Wiegen weiter kleine Schlucke.';
  switch (reason) {
    case 'ziel':
      return { title: 'Fertig: Du hast dein Zielgewicht', lines: ['Hör jetzt auf. Mehr Schwitzen bringt nichts und schadet dir.', after] };
    case 'grenze':
      return {
        title: 'Fertig: Mehr ist nicht sicher',
        warn: true,
        lines: [
          `Dir fehlen noch ${kg1(openKg)}, aber mehr Schwitzen gibt die App heute nicht frei.`,
          'Mach keinen weiteren Durchgang, auch nicht mit der anderen Methode oder mit Sport.',
          'Über Nacht wirst du meist noch etwas leichter. Ob das reicht, ist nicht sicher. Sprich deshalb jetzt mit deinem Trainer: höhere Klasse, Gewicht neu vereinbaren oder absagen. Ein verpasster Kampf ist besser als ein Notfall.',
          after,
        ],
      };
    case 'zu-viel':
      return {
        title: 'Stopp: Du hast zu viel verloren',
        warn: true,
        lines: [
          `Sicher waren höchstens ${kg1(plan.limitKg)}. Hör sofort auf und trink langsam in kleinen Schlucken, auch wenn die Waage dann wieder steigt.`,
          'Die Fachperson muss jetzt bei dir bleiben. Lass dich ärztlich ansehen, bevor du kämpfst.',
        ],
      };
    case 'nicht-erreichbar':
      return {
        title: `Lass ${method === 'sauna' ? 'die Sauna' : 'das Bad'} weg`,
        warn: true,
        lines: [
          `Dir fehlen ${kg1(openKg)}. Sicher sind heute höchstens ${kg1(plan.limitKg)}. Mit Schwitzen schaffst du das Ziel also nicht sicher.`,
          'Fang gar nicht erst an. Sprich jetzt mit deinem Trainer über eine höhere Klasse. Iss und trink wieder normal.',
        ],
      };
  }
}

/** Die ganze Anleitung. Für Anfänger ohne den Teil zum Schwitzen. */
export function cutGuide(profile: FighterProfile): GuideSection[] {
  const small = smallCutOnly(profile);
  const hours = profile.weighInHoursBeforeFight ?? 24;
  const strict = !small && hours >= WL.cutSteps.carbsStrictMinHours;
  const heat = !small && hours >= H.minRecoveryHours;
  const full = hours >= H.fullRecoveryHours;
  const out: GuideSection[] = [
    {
      title: 'Zuerst das Wichtigste',
      warn: true,
      lines: [
        'Jeder Weightcut belastet den Körper. Es gab dabei Todesfälle. Der beste Cut ist ein kleiner Cut.',
        'Diese Anleitung ersetzt keine Ärztin und keinen Arzt. Deine Mengen stehen im Ernährungsplan. Mach nie mehr, als dort steht.',
      ],
    },
    { title: 'Sofort aufhören, wenn …', warn: true, lines: [STOP_SIGNS, 'Dann: raus aus der Wärme, trinken, abkühlen, hinlegen. Der Cut ist vorbei, auch wenn das Gewicht noch nicht stimmt.', CALL_112] },
    {
      title: 'Mach keinen Weightcut, wenn …',
      lines: [
        'du unter 18 bist, schwanger bist oder stillst',
        'du eine Krankheit an Herz, Nieren oder Leber, Diabetes oder Bluthochdruck hast',
        'du regelmäßig Medikamente nimmst (frag erst ärztlich nach)',
        'du eine Essstörung hast oder hattest',
        'du Fieber, Durchfall oder einen Infekt hast',
        'du vor Kurzem eine Gehirnerschütterung hattest',
        'du schon einmal einen Hitzschlag, Muskelzerfall oder eine Ohnmacht beim Cut hattest',
        'du die Sichelzell-Anlage hast',
      ],
    },
    {
      title: 'So funktioniert es',
      lines: [
        'In der Kampfwoche verlierst du kaum Fett. Du leerst den Darm, die Kohlenhydratspeicher und höchstens einen kleinen Teil deines Wassers.',
        'An jedem Gramm Kohlenhydratspeicher hängen fast 3 g Wasser. Darum wirst du mit weniger Kohlenhydraten leichter.',
        'Die App nimmt immer zuerst die mildesten Schritte. Reicht das, kommt nichts weiter dazu.',
      ],
    },
    { title: `1. Ab ${WL.cutSteps.gutDays} Tage vorher: wenig Ballaststoffe`, lines: ['Weißer Reis statt Vollkorn, keine Bohnen, wenig rohes Gemüse. Dein Darm wird leerer. Du isst trotzdem genug.'] },
    {
      title: '2. Kohlenhydrate senken',
      lines: [
        hours < WL.cutSteps.carbsModerateMinHours
          ? 'Bei dir nicht: Zwischen Wiegen und Kampf ist zu wenig Zeit, um die Speicher wieder zu füllen.'
          : strict
            ? `Nur so weit, wie dein Plan es sagt. Sehr wenig (unter ${F.strictCarbsMaxG} g am Tag) höchstens ${WL.cutSteps.carbDays} Tage.`
            : 'Nur so weit, wie dein Plan es sagt. Ganz weglassen sollst du sie nicht.',
        ...(hours < WL.cutSteps.carbsModerateMinHours ? [] : [`Du kannst müde und gereizt sein. Trainiere an diesen Tagen locker, höchstens ${F.easyMinutes} Minuten.`]),
      ],
    },
    { title: '3. Weniger Salz', lines: ['Keine Chips, Brühe, Fertiggerichte oder Wurst. Lass Salz nicht ganz weg.'] },
  ];
  if (small) {
    out.push({
      title: '4. Trinken und Schwitzen',
      lines: ['Trink normal bis zum Wiegen. Für dich plant die App keinen Wasserverlust, also kein Schwitzen, keine Sauna und kein heißes Bad.', 'Der Grund: Wer wenig Erfahrung hat oder sich noch erholt, merkt zu spät, wenn es gefährlich wird.'],
    });
  } else {
    out.push(
      { title: '4. Trinken', lines: [`Trink normal bis zum Tag davor. Nur wenn dein Plan es sagt, trinkst du am letzten Tag weniger: etwa ${F.drinkLessMlPerKg[0]}–${F.drinkLessMlPerKg[1]} ml pro kg, nie gar nichts.`, 'Ab diesem Tag muss eine zweite Person bei dir sein.'] },
      {
        title: '5. Schwitzen nur als Letztes',
        lines: ['Nur wenn alles andere nicht reicht, und nie mehr, als dein Plan sagt. Oft reicht lockere Bewegung in normaler Kleidung.', 'Nie allein. Nie im Schwitzanzug, nie in Folie, nie im Dampfbad.'],
      },
      heat
        ? {
            title: 'Sauna oder heißes Bad',
            warn: true,
            lines: [
              'Das ist der gefährlichste Teil. Dir kann schwarz vor Augen werden, dein Körper kann überhitzen, und in der Wanne kannst du ertrinken.',
              `Sauna: höchstens ${H.sauna.maxTempC} °C, ${H.sauna.minutes} Minuten, bei dir höchstens ${full ? H.sauna.rounds : H.sauna.roundsShort} Durchgänge.`,
              `Bad: ${H.bad.tempC[0]}–${H.bad.tempC[1]} °C, ${H.bad.minutes} Minuten, bei dir höchstens ${full ? `${H.bad.rounds} Durchgänge` : `${H.bad.roundsShort} Durchgang`}.`,
              ...(full ? [] : [`Du hast weniger als ${H.fullRecoveryHours} Stunden bis zum Kampf. Darum sind es weniger Durchgänge.`]),
              'Nur eins von beiden, nur am letzten Tag, nur mit einer Fachperson im Raum. Kein Alkohol an diesem Tag und am Tag davor.',
              'Die App gibt es erst am letzten Tag frei und sagt dir nach jedem Durchgang, ob du aufhören musst.',
              'Sichere Grenzen sind kaum erforscht. Die Werte hier sind bewusst vorsichtiger als in den Studien.',
            ],
          }
        : { title: 'Sauna oder heißes Bad: bei dir nicht', lines: [BLOCK_TEXT['zu-wenig-zeit']] },
    );
  }
  out.push(
    { title: 'Nie, auch nicht mit Betreuung', lines: ['Entwässerungsmittel, Abführmittel, Einläufe, Erbrechen, Spucken, Appetitzügler oder Blutabnahme.', 'Mehrere Tage nichts essen oder gar nichts trinken.'] },
    { title: 'Nach dem Wiegen', lines: ['Trink zuerst langsam eine Elektrolytlösung aus der Apotheke. Danach leicht verdauliche Kohlenhydrate wie Reis, Weißbrot oder Banane. Den genauen Plan zeigt dir die App am Wiegetag im Ernährungsplan.', 'Keine Infusion: Das ist meist Doping, und Trinken wirkt genauso gut.'] },
    { title: 'Probe vorher', lines: ['Mach nie bei einem wichtigen Kampf deinen ersten Cut. Teste die Schritte 1 bis 3 schon Wochen vorher.'] },
    { title: 'Du schaffst das Gewicht nicht sicher?', lines: ['Sprich früh mit deinem Trainer über eine höhere Klasse. Ein verpasster Kampf ist besser als ein Notfall.'] },
  );
  if (profile.sex === 'female') {
    out.push({ title: 'Für Frauen', lines: ['Vor der Periode kann dein Gewicht durch Wasser steigen, und in der zweiten Zyklushälfte reagiert dein Körper anders auf Hitze.', 'Fast alle Studien zum Weightcut wurden nur mit Männern gemacht. Plane deshalb lieber vorsichtiger.'] });
  }
  return out;
}
