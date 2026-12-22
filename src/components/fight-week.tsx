// Kampfwoche auf der Seite „Ernährungsplan“: Gewicht nachfragen, Gesundheitsfragen, Hinweise, Tageskarte.
// Alle Texte und Mengen kommen aus dem Code, nie von der KI.

import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/form';
import { RefuelView } from '@/components/refuel-plan';
import type { FightDay } from '@/lib/nutrition/day-targets';
import type { FightWeekState } from '@/lib/nutrition/fight-week';
import type { WeighInInput } from '@/lib/nutrition/refuel';
import type { NutritionMeal } from '@/lib/nutrition/plan-schema';
import { dayTotals, saltToAdd } from '@/lib/nutrition/validate-plan';
import { formatGermanDate } from '@/lib/profile-validation';
import { radius, themed } from '@/theme';

const fmt = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 1 });

/** Ausschluss-Liste aus docs/plan-schritt6-weightcut.md, Abschnitt 5. */
const HEALTH = [
  'Ich bin schwanger oder könnte es sein.',
  'Ich habe eine Krankheit an Herz, Nieren oder Leber, Diabetes oder Bluthochdruck.',
  'Ich stille.',
  'Meine Periode ist seit 3 Monaten oder länger ausgeblieben.',
  'Ich nehme regelmäßig Medikamente oder in diesen Tagen Schmerzmittel wie Ibuprofen.',
  'Ich nehme Mittel zum Entwässern oder sogenannte Fatburner.',
  'Ich hatte vor Kurzem eine Gehirnerschütterung.',
  'Ich habe in den letzten Wochen schon einen Weightcut gemacht.',
  'Ich habe oder hatte eine Essstörung.',
  'Ich habe gerade Fieber, Durchfall oder einen Infekt.',
  'Ich hatte schon einmal einen Hitzschlag, Muskelzerfall oder eine Ohnmacht beim Weightcut.',
  'Ich habe die Sichelzell-Anlage (eine angeborene Besonderheit im Blut).',
];

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.box}>
      <Text style={styles.title}>{title}</Text>
      {children}
    </View>
  );
}

type GateProps = {
  state: Exclude<FightWeekState, { kind: 'keine' }>;
  onHealth: (ok: boolean | null) => void;
  weighIn: WeighInInput;
  onWeighIn: (next: WeighInInput) => void;
};

export function FightWeekGate({ state, onHealth, weighIn, onWeighIn }: GateProps) {
  const styles = useStyles();
  switch (state.kind) {
    case 'wiegen':
      return <RefuelView refuel={state.refuel} weighIn={weighIn} onWeighIn={onWeighIn} />;
    case 'gewicht-fehlt':
      return (
        <Box title="Kampfwoche: Wie schwer bist du jetzt?">
          <Text style={styles.text}>
            Für den Plan bis zum Wiegen braucht die App dein aktuelles Gewicht. Wieg dich morgens nach der Toilette und vor dem Frühstück und trag den
            Wert ein.
          </Text>
          <Button title="Gewicht eintragen" onPress={() => router.push('/gewicht')} />
        </Box>
      );
    case 'fragen':
      return (
        <Box title="Vor dem Weightcut: Trifft etwas davon auf dich zu?">
          {HEALTH.map((h) => (
            <Text key={h} style={styles.text}>
              • {h}
            </Text>
          ))}
          {state.partner ? (
            <Text style={styles.text}>
              Außerdem brauchst du ab dem letzten Tag vor dem Wiegen eine zweite Person, die bei dir ist. Ohne sie darfst du den Weightcut nicht machen.
            </Text>
          ) : null}
          <Button title={state.partner ? 'Nichts davon, zweite Person ist dabei' : 'Nein, nichts davon'} onPress={() => onHealth(true)} />
          <Button title={state.partner ? 'Etwas trifft zu oder ich bin allein' : 'Ja, mindestens eins'} variant="secondary" onPress={() => onHealth(false)} />
        </Box>
      );
    case 'kein-cut':
      if (state.stopped) {
        return (
          <Box title="Der Weightcut ist abgebrochen">
            <Text style={styles.text}>
              Du hast den Weightcut abgebrochen, weil es dir nicht gut ging. Das war richtig. Trink und iss wieder normal und lass dich ärztlich ansehen, bevor du
              kämpfst. Für diesen Kampf plant die App keinen Weightcut mehr.
            </Text>
            <Button title="Was tun, wenn es mir schlecht geht?" onPress={() => router.push('/sauna-bad')} />
          </Box>
        );
      }
      return (
        <Box title="Kein Weightcut-Plan">
          <Text style={styles.text}>
            Mit deiner Antwort wäre ein Weightcut zu riskant. Die App plant ihn deshalb nicht. Iss und trink normal weiter und sprich mit deiner Ärztin
            oder deinem Arzt und mit deinem Trainer, zum Beispiel über eine höhere Gewichtsklasse.
          </Text>
          <Button title="Antwort ändern" variant="secondary" onPress={() => onHealth(null)} />
        </Box>
      );
    case 'wiegetag-fehlt':
      return (
        <Box title="An welchem Tag ist das Wiegen?">
          <Text style={styles.text}>
            Aus den Stunden allein ist der Tag nicht klar. Ohne ihn könnte der Plan um einen Tag falsch liegen. Bitte wähle den Tag aus.
          </Text>
          <Button title="Wiegetag auswählen" onPress={() => router.push('/kampf-geaendert')} />
        </Box>
      );
    case 'zu-schwer':
      return (
        <Box title="Weightcut abbrechen">
          <Text style={styles.text}>
            Du wiegst {fmt(state.kg)} kg. Bis {fmt(state.targetKg)} kg müsstest du mehr Wasser verlieren, als sicher ist. Trink und iss wieder normal und sprich
            jetzt mit deinem Trainer über eine höhere Klasse. Versuch es nicht mit Schwitzen oder ohne Trinken.
          </Text>
          <Button title="Gewicht prüfen" variant="secondary" onPress={() => router.push('/gewicht')} />
        </Box>
      );
    case 'nicht-erreichbar':
      return (
        <Box title="Ziel nicht sicher erreichbar">
          <Text style={styles.text}>
            Von deinem Gewicht zu Beginn der Kampfwoche ({fmt(state.basis.weight.currentKg)} kg) kommst du bis zum Wiegen nicht sicher auf{' '}
            {fmt(state.basis.weight.targetKg)} kg. Die App plant deshalb keinen Weightcut. Versuch es nicht auf eigene Faust mit Schwitzen oder ohne
            Trinken. Sprich jetzt mit deinem Trainer über eine höhere Klasse.
          </Text>
          <Button title="Zu „Heute“" variant="secondary" onPress={() => router.navigate('/uebersicht')} />
        </Box>
      );
    case 'nicht-planbar':
      return (
        <Box title="Kein Plan für die Kampfwoche möglich">
          <Text style={styles.text}>
            Mit deiner Ernährungsform und deinen Unverträglichkeiten bleiben zu wenige passende Lebensmittel für die Tage vor dem Wiegen. Sprich dafür
            bitte mit einer Ernährungsfachkraft.
          </Text>
        </Box>
      );
    case 'ok': {
      const f = state.week.fightWeek!;
      return (
        <Box title="Kampfwoche">
          <Text style={styles.text}>
            {f.cut
              ? `Plan bis zum Wiegen am ${formatGermanDate(f.weighIn)}: von ${fmt(f.startKg)} kg auf ${fmt(f.targetKg)} kg.`
              : `Bis zum Wiegen am ${formatGermanDate(f.weighIn)} brauchst du keinen Weightcut. Iss nach Plan und trink normal.`}
          </Text>
          {state.week.warnings.map((w) => (
            <Text key={w} style={styles.text}>
              • {w}
            </Text>
          ))}
          {f.cut ? (
            <Text style={styles.text}>
              • Brich den Weightcut sofort ab und trink etwas, wenn dir schwindlig oder übel ist, du Herzrasen, Kopfschmerzen oder Krämpfe hast oder
              kaum noch Urin kommt. Bei Verwirrtheit, Lallen, Krampfanfall, Zusammenbruch oder Brustschmerzen: Notruf 112. Ist die Person überhitzt,
              sofort kühlen. Dunkler, colafarbener Urin: sofort in die Notaufnahme.
            </Text>
          ) : null}
          {f.cut && state.week.days[0]?.fight?.daysBefore === 1 && (state.basis.weight.cutStages?.sweatPercent ?? 0) > 0 ? (
            <Button title="Sauna oder heißes Bad prüfen" onPress={() => router.push('/sauna-bad')} />
          ) : null}
          {f.cut ? <Button title="Weightcut-Anleitung" variant="secondary" onPress={() => router.push('/weightcut')} /> : null}
        </Box>
      );
    }
  }
}

const CARBS: Record<FightDay['carbs'], string> = {
  normal: 'normal',
  moderat: 'gesenkt',
  streng: 'sehr wenig',
};

export function FightDayCard({ fight, meals }: { fight: FightDay; meals: NutritionMeal[] }) {
  const styles = useStyles();
  const t = dayTotals(meals);
  const when = fight.daysBefore === 1 ? 'letzter Tag vor dem Wiegen' : `${fight.daysBefore} Tage vor dem Wiegen`;
  const rows: [string, string][] = [
    ['Trinken', `${fmt(fight.drinkL[0])}–${fmt(fight.drinkL[1])} Liter`],
    ['Kohlenhydrate', CARBS[fight.carbs]],
  ];
  if (fight.cut) {
    rows.push(['Ballaststoffe', `${fmt(t.ballaststoffe)} g (höchstens ${fight.cut.fiberMaxG} g)`]);
    rows.push(['Salz zum Würzen', `etwa ${fmt(saltToAdd(meals, fight.cut.sodiumMg))} g`]);
  }
  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        {formatGermanDate(fight.date)} · {when}
      </Text>
      {rows.map(([k, v]) => (
        <View key={k} style={styles.row}>
          <Text style={styles.label}>{k}</Text>
          <Text style={styles.value}>{v}</Text>
        </View>
      ))}
      <Text style={styles.note}>
        {fight.drinkLess
          ? 'An diesem Tag trinkst du weniger, in kleinen Schlucken über den Tag verteilt. Nie weniger als hier steht und nie gar nichts.'
          : 'Trink über den Tag verteilt, nicht viel auf einmal.'}
        {' Alle Getränke zählen mit, vom Aufstehen bis zum Schlafengehen.'}
        {fight.cut ? ' 1 gestrichener Teelöffel Salz sind etwa 5 g. Lass Salz nicht ganz weg.' : ''}
      </Text>
      {fight.carbs !== 'normal' ? (
        <Text style={styles.note}>Heute höchstens 60 Minuten locker trainieren. Das normale Vereinstraining ist an diesem Tag zu hart.</Text>
      ) : null}
      {fight.drinkLess ? (
        <Text style={styles.note}>Mach heute nur weiter, wenn du gesund bist: kein Fieber, kein Durchfall, kein Infekt. Sonst trink und iss normal.</Text>
      ) : null}
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  box: { backgroundColor: colors.warnBg, borderColor: colors.warnBorder, borderWidth: 1, borderRadius: radius, padding: 14, gap: 8 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  text: { fontSize: 14, color: colors.warnText, lineHeight: 20 },
  card: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 20, paddingBottom: 4, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  label: { fontSize: 14, color: colors.textMuted },
  value: { fontSize: 14, fontWeight: '600', color: colors.text, flexShrink: 1, textAlign: 'right' },
  note: { fontSize: 14, color: colors.textMuted, lineHeight: 19, marginTop: 4 },
}));
