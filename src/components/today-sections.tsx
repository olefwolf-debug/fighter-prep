// „Training heute“ und „Essen heute“ auf dem Bildschirm Heute.

import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Section } from '@/components/form';
import type { FightWeekState } from '@/lib/nutrition/fight-week';
import type { shownNutrition } from '@/lib/nutrition/shown-plan';
import type { TodayTraining } from '@/lib/today';
import { themed } from '@/theme';
import type { Weekday } from '@/types/profile';

function Line({ title, detail, right }: { title: string; detail?: string; right: string }) {
  const styles = useStyles();
  return (
    <View style={styles.line}>
      <View style={styles.left}>
        <Text style={styles.title}>{title}</Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
      <Text style={styles.right}>{right}</Text>
    </View>
  );
}

export function TrainingToday({ training, hasPlan, easyOnly }: { training: TodayTraining; hasPlan: boolean; easyOnly: boolean }) {
  const styles = useStyles();
  const { items, isFight, isWeighIn, outdated } = training;
  return (
    <Section title="Training heute">
      {isWeighIn ? <Text style={styles.mark}>Heute ist Wiegen.</Text> : null}
      {isFight ? <Text style={styles.mark}>Heute ist dein Kampf. Viel Erfolg!</Text> : null}
      {items.length === 0 && !isFight && !isWeighIn ? <Text style={styles.text}>Heute ist kein Training geplant.</Text> : null}
      {items.length > 0 ? (
        <View>
          {items.map((t, i) => (
            <Line key={i} title={t.title} detail={`${t.minutes} Minuten${t.extra ? ', Zusatzeinheit' : ''}`} right={t.time ?? 'Zeit frei'} />
          ))}
        </View>
      ) : null}
      {easyOnly ? (
        <Text style={styles.text}>Heute höchstens 60 Minuten locker trainieren. Das normale Vereinstraining ist an diesem Tag zu hart.</Text>
      ) : null}
      {outdated ? <Text style={styles.text}>Dein Trainingsplan passt nicht mehr zu deinen Angaben. Erstelle ihn neu.</Text> : null}
      <Button title={hasPlan ? 'Trainingsplan ansehen' : 'Trainingsplan erstellen'} variant="secondary" onPress={() => router.push('/trainingsplan')} />
    </Section>
  );
}

export function FoodToday({ food, fight, day }: { food: ReturnType<typeof shownNutrition>; fight: FightWeekState['kind']; day: Weekday }) {
  const styles = useStyles();
  const open = () => router.navigate('/ernaehrungsplan');
  // In der Kampfwoche gehören Mengen, Trinken und Warnungen zusammen. Deshalb hier nur der Weg dorthin.
  if (fight !== 'keine') {
    return (
      <Section title="Essen heute">
        <Text style={styles.text}>In der Kampfwoche gilt ein eigener Plan. Was du heute isst und trinkst, steht mit allen Hinweisen unter „Essen“.</Text>
        <Button title="Essen und Trinken ansehen" variant="secondary" onPress={open} />
      </Section>
    );
  }
  const target = food.week?.days.find((d) => d.day === day)?.targets;
  const meals = food.needsNew ? [] : (food.shown?.tage.find((t) => t.tag === day)?.mahlzeiten ?? []);
  return (
    <Section title="Essen heute">
      {target ? (
        <View>
          <Line title="Kalorien" right={target.kcal.toLocaleString('de-DE')} />
          <Line title="Eiweiß" right={`${target.proteinG} g`} />
          {meals.map((m, i) => (
            <Line key={i} title={m.gericht} detail={m.name} right={m.zeitpunkt} />
          ))}
        </View>
      ) : (
        <Text style={styles.text}>Mit deinen Angaben kann die App keinen sicheren Ernährungsplan berechnen. Die Gründe stehen weiter unten.</Text>
      )}
      {target && food.needsNew ? <Text style={styles.text}>Dein Ernährungsplan passt nicht mehr. Erstelle ihn unter „Essen“ neu.</Text> : null}
      {target ? <Button title={meals.length > 0 ? 'Mengen und Zubereitung' : 'Ernährungsplan erstellen'} variant="secondary" onPress={open} /> : null}
    </Section>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: colors.line },
  left: { flex: 1, gap: 1 },
  title: { fontSize: 16, color: colors.text },
  detail: { fontSize: 14, color: colors.textMuted },
  right: { fontSize: 16, fontWeight: '700', color: colors.text, maxWidth: '45%', textAlign: 'right', fontVariant: ['tabular-nums'] },
  mark: { fontSize: 16, fontWeight: '700', color: colors.text },
  text: { fontSize: 15, lineHeight: 21, color: colors.textMuted },
}));
