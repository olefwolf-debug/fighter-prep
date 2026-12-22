// Auffüllen nach dem Wiegen auf der Seite „Ernährungsplan“. Mengen aus refuel.ts, Texte aus refuel-text.ts.

import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/form';
import { TimeField } from '@/components/picker-field';
import type { Refuel } from '@/lib/nutrition/refuel';
import { clockText, refuelText, whenText } from '@/lib/nutrition/refuel-text';
import { colors, radius } from '@/theme';

type Props = { refuel: Refuel; weighInTime: string | null; onWeighInTime: (time: string | null) => void };

export function RefuelView({ refuel, weighInTime, onWeighInTime }: Props) {
  const { title, sections } = refuelText(refuel);
  const meals = refuel.kind === 'plan' ? refuel.plan.meals.filter((m) => m.items.length > 0) : [];
  return (
    <View style={styles.wrap}>
      <Text style={styles.heading}>{title}</Text>
      {refuel.kind === 'plan' ? (
        <View style={styles.card}>
          <TimeField
            label="Wann ist dein Wiegen? (freiwillig)"
            value={weighInTime ?? ''}
            onChange={onWeighInTime}
            error={refuel.timeMismatch ? 'Diese Uhrzeit passt nicht zu deinem Wiegetag und den Stunden bis zum Kampf. Bitte prüf sie. So lange rechnet die App ohne Uhrzeit.' : undefined}
          />
          <Text style={styles.note}>
            {refuel.plan.weighInClock !== null
              ? `Dein Kampf wäre dann etwa ${clockText(refuel.plan.weighInClock, refuel.plan.hours)}. Alle Uhrzeiten sind ungefähr.`
              : 'Mit der Uhrzeit zeigt dir die App echte Uhrzeiten und plant die Nacht genauer.'}
          </Text>
          {weighInTime !== null ? <Button title="Uhrzeit entfernen" variant="secondary" onPress={() => onWeighInTime(null)} /> : null}
        </View>
      ) : null}
      {sections.map((s, i) => (
        <View key={i} style={[styles.card, s.title.startsWith('Ehrlich') && styles.warn]}>
          {s.title ? <Text style={styles.title}>{s.title}</Text> : null}
          {s.lines.map((l) => (
            <Text key={l} style={styles.text}>
              {s.lines.length > 1 ? '• ' : ''}
              {l}
            </Text>
          ))}
        </View>
      ))}
      {meals.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.title}>Beispiel: So kann dein Essen aussehen</Text>
          {meals.map((m) => (
            <View key={m.hour} style={styles.meal}>
              <Text style={styles.when}>
                {m.kind === 'snack' ? 'Snack' : 'Mahlzeit'} {whenText(m, refuel.kind === 'plan' ? refuel.plan.sleep : null, refuel.kind === 'plan' ? refuel.plan.weighInClock : null)}
              </Text>
              {m.items.map((x) => (
                <Text key={x.food.id} style={styles.text}>
                  {x.grams} g {x.food.name}
                  {x.food.zustand === 'trocken' ? ' (trocken gewogen)' : x.food.gruppe === 'obst' ? ' (ohne Schale)' : x.food.zustand === 'roh' ? ' (roh gewogen)' : ''}
                </Text>
              ))}
            </View>
          ))}
          <Text style={styles.note}>
            {refuel.kind === 'plan' && refuel.plan.weighInClock !== null ? '' : 'Die Zeiten zählen ab dem Wiegen. '}Iss große Portionen langsam oder teil sie auf. Du kannst Lebensmittel tauschen, wenn du andere besser verträgst. Hast du keinen Hunger, zwing dich nicht.
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  heading: { fontSize: 20, fontWeight: '700', color: colors.text },
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 16, gap: 8 },
  warn: { backgroundColor: '#fffbeb', borderColor: '#fcd34d', borderWidth: 1 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  text: { fontSize: 15, color: colors.text, lineHeight: 22 },
  meal: { gap: 2, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border },
  when: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
  note: { fontSize: 13, color: colors.textMuted, lineHeight: 19 },
});
