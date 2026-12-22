// Feste Texte zur Weightcut-Anleitung und zu Sauna/Bad (nie von der KI). Schritt 6.5.
// Getrennt von den Bildschirmen, damit Tests sie prüfen können. Zahlen kommen aus der Konfiguration.

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { smallCutOnly } from '@/lib/training/rules';
import type { FighterProfile } from '@/types/profile';

import type { HeatBlock, HeatDone, HeatMethod, HeatPlan } from './heat';
import { msg, num, t } from '@/i18n';

const H = WL.heat;
const F = WL.fightWeekFood;
const kg1 = (n: number) => t('{0} kg', num(n, { maximumFractionDigits: 1 }));

export interface GuideSection {
  title: string;
  lines: string[];
  /** Gelber Warnkasten. */
  warn?: boolean;
}

export const STOP_SIGNS =
  msg('Dir ist schwindlig oder übel, du hast Kopfschmerzen, Herzrasen oder Muskelkrämpfe, dir wird kalt trotz Hitze, du schwitzt plötzlich nicht mehr oder es kommt kaum noch Urin.');
export const CALL_112 =
  msg('Notruf 112, wenn jemand verwirrt ist, lallt, zusammenbricht, krampft, Brustschmerzen hat oder sehr dunklen, colafarbenen Urin hat. Bei Verdacht auf Hitzschlag: 112 rufen und sofort mit kaltem Wasser am ganzen Körper kühlen. Nicht erst auf den Rettungswagen warten.');

/** „Mir geht es nicht gut“: Reihenfolge der ersten Hilfe. */
export const FIRST_AID: string[] = [
  msg('Sofort raus aus der Hitze. Lass dir beim Aufstehen und Aussteigen helfen. Bleib nicht allein.'),
  msg('Leg dich an einen kühlen Ort und leg die Beine hoch. Zieh warme Kleidung aus.'),
  msg('Kühl dich mit kalten, nassen Tüchern an Kopf, Hals und Körper.'),
  msg('Trink in kleinen Schlucken Wasser oder Elektrolytlösung, wenn du wach bist und dich nicht übergibst.'),
  msg('Ist jemand bewusstlos: 112 rufen und nichts zu trinken geben. Atmet die Person normal, in die stabile Seitenlage legen. Atmet sie nicht normal: Herzdruckmassage.'),
  msg('Geht es dir nach 15 Minuten nicht deutlich besser, hol ärztliche Hilfe.'),
];

export const HEAT_CONFIRM: string[] = [
  msg('Eine Fachperson ist die ganze Zeit bei mir und hat ein Telefon dabei: jemand mit medizinischer Ausbildung oder eine Ernährungsfachkraft, die Weightcuts betreut. Ein Trainingspartner allein reicht nicht.'),
  msg('Ich fühle mich heute gesund: kein Fieber, kein Infekt, kein Durchfall, kein Schwindel.'),
  msg('Ich habe heute und gestern keinen Alkohol getrunken.'),
  msg('Ich habe heute nicht hart trainiert.'),
  msg('Ich habe schon einmal einen Weightcut gemacht.'),
];

export const METHOD_LABEL: Record<HeatMethod, string> = { sauna: msg('Trockene Sauna'), bad: msg('Heißes Bad') };

/** Ablauf für einen Durchgang. */
export function methodLines(method: HeatMethod, rounds: number): string[] {
  const often = rounds === 1 ? t('Nur 1 Durchgang.') : t('Höchstens {0} Durchgänge.', rounds);
  const own =
    method === 'sauna'
      ? [
          t('Höchstens {0} °C, trockene Hitze. Keine Aufgüsse.', H.sauna.maxTempC),
          t('Pro Durchgang höchstens {0} Minuten. {1}', H.sauna.minutes, often),
          t('Danach mindestens {0} Minuten raus aus der Wärme.', H.sauna.pauseMin),
          t('Setz dich oder leg dich auf die untere Bank. Steh langsam auf.'),
        ]
      : [
          t('Wasser zwischen {0} und {1} °C. Miss mit einem Thermometer und lass nie heißeres Wasser nachlaufen. Salz bringt nichts extra.', H.bad.tempC[0], H.bad.tempC[1]),
          t('Pro Durchgang höchstens {0} Minuten. {1}', H.bad.minutes, often),
          t('Danach mindestens {0} Minuten raus aus der Wärme. Nicht in Decken oder Folie einwickeln.', H.bad.pauseMin),
          t('Der Kopf bleibt immer über Wasser. Die Fachperson sitzt daneben und hilft dir beim Aufstehen.'),
        ];
  return [
    ...own,
    t('Fang nicht direkt vor dem Schlafen an.'),
    t('Trink in den Pausen kleine Schlucke. Deine Trinkmenge für heute bleibt gleich.'),
    t('Schließ die Tür nicht ab. Trockne dich nach jedem Durchgang ab und wieg dich.'),
    t('Früher aufhören ist immer richtig. Halte nie durch, um Zeit oder Gewicht zu schaffen.'),
  ];
}

export const BLOCK_TEXT: Record<HeatBlock, string> = {
  jugend: msg('Weightcut-Pläne gibt es erst ab 18.'),
  anfaenger: msg('Für dich plant die App nur einen kleinen Weightcut ohne Schwitzen. Sauna und heißes Bad gehören nicht dazu, weil dein Körper den Wasserverlust noch nicht kennt oder sich erst wieder erholen muss.'),
  'zu-wenig-zeit': msg('Zwischen Wiegen und Kampf liegen weniger als {0} Stunden. Das ist zu kurz, um das verlorene Wasser wieder aufzufüllen. Darum gibt es für dich keine Sauna und kein heißes Bad.'),
  'kein-cut': msg('Die App hat gerade keinen Weightcut für dich freigegeben. Im Ernährungsplan steht, was fehlt oder warum. Geh bis dahin nicht zum Schwitzen in die Sauna oder ins heiße Bad.'),
  'nicht-noetig': msg('Du brauchst kein Schwitzen, um dein Ziel zu erreichen. Lass Sauna und heißes Bad weg: Unnötiger Wasserverlust macht dich nur schwächer.'),
  'zu-wenig': msg('Durch Schwitzen fehlt nur noch sehr wenig. Dafür lohnt sich das Risiko von Sauna oder heißem Bad nicht. Lockere Bewegung reicht. Mach auch das nicht allein.'),
  'noch-nicht': msg('Dafür ist es noch zu früh. Sauna oder heißes Bad kommen höchstens am letzten Tag vor dem Wiegen dran, wenn dann noch Gewicht fehlt.'),
  'gewicht-heute': msg('Trag zuerst dein Gewicht von heute Morgen ins Tagebuch ein. Dann prüft die App, ob der Cut noch sicher ist.'),
};

export const blockText = (reason: HeatBlock) => t(BLOCK_TEXT[reason], H.minRecoveryHours);

export function doneText(reason: HeatDone, method: HeatMethod, plan: HeatPlan, openKg: number): GuideSection {
  const after = t('Bleib raus aus der Wärme und ruh dich aus. Trink bis zum Wiegen weiter kleine Schlucke.');
  switch (reason) {
    case 'ziel':
      return { title: t('Fertig: Du hast dein Zielgewicht'), lines: [t('Hör jetzt auf. Mehr Schwitzen bringt nichts und schadet dir.'), after] };
    case 'grenze':
      return {
        title: t('Fertig: Mehr ist nicht sicher'),
        warn: true,
        lines: [
          t('Dir fehlen noch {0}, aber mehr Schwitzen gibt die App heute nicht frei.', kg1(openKg)),
          t('Mach keinen weiteren Durchgang, auch nicht mit der anderen Methode oder mit Sport.'),
          t('Über Nacht wirst du meist noch etwas leichter. Ob das reicht, ist nicht sicher. Sprich deshalb jetzt mit deinem Trainer: höhere Klasse, Gewicht neu vereinbaren oder absagen. Ein verpasster Kampf ist besser als ein Notfall.'),
          after,
        ],
      };
    case 'zu-viel':
      return {
        title: t('Stopp: Du hast zu viel verloren'),
        warn: true,
        lines: [
          t('Sicher waren höchstens {0}. Hör sofort auf und trink langsam in kleinen Schlucken, auch wenn die Waage dann wieder steigt.', kg1(plan.limitKg)),
          t('Die Fachperson muss jetzt bei dir bleiben. Lass dich ärztlich ansehen, bevor du kämpfst.'),
        ],
      };
    case 'nicht-erreichbar':
      return {
        title: method === 'sauna' ? t('Lass die Sauna weg') : t('Lass das Bad weg'),
        warn: true,
        lines: [
          t('Dir fehlen {0}. Sicher sind heute höchstens {1}. Mit Schwitzen schaffst du das Ziel also nicht sicher.', kg1(openKg), kg1(plan.limitKg)),
          t('Fang gar nicht erst an. Sprich jetzt mit deinem Trainer über eine höhere Klasse. Iss und trink wieder normal.'),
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
      title: t('Zuerst das Wichtigste'),
      warn: true,
      lines: [
        t('Jeder Weightcut belastet den Körper. Es gab dabei Todesfälle. Der beste Cut ist ein kleiner Cut.'),
        t('Diese Anleitung ersetzt keine Ärztin und keinen Arzt. Deine Mengen stehen im Ernährungsplan. Mach nie mehr, als dort steht.'),
      ],
    },
    { title: t('Sofort aufhören, wenn …'), warn: true, lines: [STOP_SIGNS, t('Dann: raus aus der Wärme, trinken, abkühlen, hinlegen. Der Cut ist vorbei, auch wenn das Gewicht noch nicht stimmt.'), CALL_112] },
    {
      title: t('Mach keinen Weightcut, wenn …'),
      lines: [
        t('du unter 18 bist, schwanger bist oder stillst'),
        t('du eine Krankheit an Herz, Nieren oder Leber, Diabetes oder Bluthochdruck hast'),
        t('du regelmäßig Medikamente nimmst (frag erst ärztlich nach)'),
        t('du eine Essstörung hast oder hattest'),
        t('du Fieber, Durchfall oder einen Infekt hast'),
        t('du vor Kurzem eine Gehirnerschütterung hattest'),
        t('du schon einmal einen Hitzschlag, Muskelzerfall oder eine Ohnmacht beim Cut hattest'),
        t('du die Sichelzell-Anlage hast'),
      ],
    },
    {
      title: t('So funktioniert es'),
      lines: [
        t('In der Kampfwoche verlierst du kaum Fett. Du leerst den Darm, die Kohlenhydratspeicher und höchstens einen kleinen Teil deines Wassers.'),
        t('An jedem Gramm Kohlenhydratspeicher hängen fast 3 g Wasser. Darum wirst du mit weniger Kohlenhydraten leichter.'),
        t('Die App nimmt immer zuerst die mildesten Schritte. Reicht das, kommt nichts weiter dazu.'),
      ],
    },
    { title: t('1. Ab {0} Tage vorher: wenig Ballaststoffe', WL.cutSteps.gutDays), lines: [t('Weißer Reis statt Vollkorn, keine Bohnen, wenig rohes Gemüse. Dein Darm wird leerer. Du isst trotzdem genug.')] },
    {
      title: t('2. Kohlenhydrate senken'),
      lines: [
        hours < WL.cutSteps.carbsModerateMinHours
          ? t('Bei dir nicht: Zwischen Wiegen und Kampf ist zu wenig Zeit, um die Speicher wieder zu füllen.')
          : strict
            ? t('Nur so weit, wie dein Plan es sagt. Sehr wenig (unter {0} g am Tag) höchstens {1} Tage.', F.strictCarbsMaxG, WL.cutSteps.carbDays)
            : t('Nur so weit, wie dein Plan es sagt. Ganz weglassen sollst du sie nicht.'),
        ...(hours < WL.cutSteps.carbsModerateMinHours ? [] : [t('Du kannst müde und gereizt sein. Trainiere an diesen Tagen locker, höchstens {0} Minuten.', F.easyMinutes)]),
      ],
    },
    { title: t('3. Weniger Salz'), lines: [t('Keine Chips, Brühe, Fertiggerichte oder Wurst. Lass Salz nicht ganz weg.')] },
  ];
  if (small) {
    out.push({
      title: t('4. Trinken und Schwitzen'),
      lines: [t('Trink normal bis zum Wiegen. Für dich plant die App keinen Wasserverlust, also kein Schwitzen, keine Sauna und kein heißes Bad.'), t('Der Grund: Wer wenig Erfahrung hat oder sich noch erholt, merkt zu spät, wenn es gefährlich wird.')],
    });
  } else {
    out.push(
      { title: t('4. Trinken'), lines: [t('Trink normal bis zum Tag davor. Nur wenn dein Plan es sagt, trinkst du am letzten Tag weniger: etwa {0}–{1} ml pro kg, nie gar nichts.', F.drinkLessMlPerKg[0], F.drinkLessMlPerKg[1]), t('Ab diesem Tag muss eine zweite Person bei dir sein.')] },
      {
        title: t('5. Schwitzen nur als Letztes'),
        lines: [t('Nur wenn alles andere nicht reicht, und nie mehr, als dein Plan sagt. Oft reicht lockere Bewegung in normaler Kleidung.'), t('Nie allein. Nie im Schwitzanzug, nie in Folie, nie im Dampfbad.')],
      },
      heat
        ? {
            title: t('Sauna oder heißes Bad'),
            warn: true,
            lines: [
              t('Das ist der gefährlichste Teil. Dir kann schwarz vor Augen werden, dein Körper kann überhitzen, und in der Wanne kannst du ertrinken.'),
              t('Sauna: höchstens {0} °C, {1} Minuten, bei dir höchstens {2} Durchgänge.', H.sauna.maxTempC, H.sauna.minutes, full ? H.sauna.rounds : H.sauna.roundsShort),
              t('Bad: {0}–{1} °C, {2} Minuten, bei dir höchstens {3}.', H.bad.tempC[0], H.bad.tempC[1], H.bad.minutes, full ? t('{0} Durchgänge', H.bad.rounds) : t('{0} Durchgang', H.bad.roundsShort)),
              ...(full ? [] : [t('Du hast weniger als {0} Stunden bis zum Kampf. Darum sind es weniger Durchgänge.', H.fullRecoveryHours)]),
              t('Nur eins von beiden, nur am letzten Tag, nur mit einer Fachperson im Raum. Kein Alkohol an diesem Tag und am Tag davor.'),
              t('Die App gibt es erst am letzten Tag frei und sagt dir nach jedem Durchgang, ob du aufhören musst.'),
              t('Sichere Grenzen sind kaum erforscht. Die Werte hier sind bewusst vorsichtiger als in den Studien.'),
            ],
          }
        : { title: t('Sauna oder heißes Bad: bei dir nicht'), lines: [blockText('zu-wenig-zeit')] },
    );
  }
  out.push(
    { title: t('Nie, auch nicht mit Betreuung'), lines: [t('Entwässerungsmittel, Abführmittel, Einläufe, Erbrechen, Spucken, Appetitzügler oder Blutabnahme.'), t('Mehrere Tage nichts essen oder gar nichts trinken.')] },
    { title: t('Nach dem Wiegen'), lines: [t('Trink zuerst langsam eine Elektrolytlösung aus der Apotheke. Danach leicht verdauliche Kohlenhydrate wie Reis, Weißbrot oder Banane. Den genauen Plan zeigt dir die App am Wiegetag im Ernährungsplan.'), t('Keine Infusion: Das ist meist Doping, und Trinken wirkt genauso gut.')] },
    { title: t('Probe vorher'), lines: [t('Mach nie bei einem wichtigen Kampf deinen ersten Cut. Teste die Schritte 1 bis 3 schon Wochen vorher.')] },
    { title: t('Du schaffst das Gewicht nicht sicher?'), lines: [t('Sprich früh mit deinem Trainer über eine höhere Klasse. Ein verpasster Kampf ist besser als ein Notfall.')] },
  );
  if (profile.sex === 'female') {
    out.push({ title: t('Für Frauen'), lines: [t('Vor der Periode kann dein Gewicht durch Wasser steigen, und in der zweiten Zyklushälfte reagiert dein Körper anders auf Hitze.'), t('Fast alle Studien zum Weightcut wurden nur mit Männern gemacht. Plane deshalb lieber vorsichtiger.')] });
  }
  return out;
}
