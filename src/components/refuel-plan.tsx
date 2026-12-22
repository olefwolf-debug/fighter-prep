// Auffüllen nach dem Wiegen auf der Seite „Ernährungsplan“. Mengen aus refuel.ts, Texte aus refuel-text.ts.

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, TextField } from '@/components/form';
import { TimeField } from '@/components/picker-field';
import type { Refuel, WeighInInput } from '@/lib/nutrition/refuel';
import { clockText, refuelText, weightError, whenText } from '@/lib/nutrition/refuel-text';
import { parseNumber } from '@/lib/profile-validation';
import { validKg } from '@/lib/weight/diary';
import { radius, themed } from '@/theme';
import { decimal, t } from '@/i18n';

type Props = { refuel: Refuel; weighIn: WeighInInput; onWeighIn: (next: WeighInInput) => void };

/** Freiwillig: Gewicht beim Wiegen. Halbe Eingaben („7“) zählen noch nicht. */
function WeightField({ refuel, weighIn, onWeighIn }: Props & { refuel: Extract<Refuel, { kind: 'plan' }> }) {
  const styles = useStyles();
  const [text, setText] = useState(weighIn.kg === null ? '' : decimal(weighIn.kg));
  const change = (typed: string) => {
    setText(typed);
    const n = parseNumber(typed);
    const kg = validKg(n) ? n : null;
    if (kg !== weighIn.kg) onWeighIn({ ...weighIn, kg });
  };
  const unreadable = text.trim().length > 1 && !validKg(parseNumber(text));
  return (
    <>
      <TextField
        label={t('Was hat die Waage beim Wiegen gezeigt? (freiwillig)')}
        value={text}
        onChangeText={change}
        suffix={t('kg')}
        inputMode="decimal"
        placeholder="z. B. 74,8"
        maxLength={6}
        error={unreadable ? t('Bitte gib dein Gewicht als Zahl ein, z. B. 74,8.') : weightError(refuel)}
      />
      <Text style={styles.note}>
        {refuel.weight === 'ok' ? t('Die Mengen passen jetzt zu deinem echten Gewicht.') : t('Ohne diese Zahl rechnet die App mit deinem Zielgewicht.')}
      </Text>
    </>
  );
}

export function RefuelView({ refuel, weighIn, onWeighIn }: Props) {
  const styles = useStyles();
  const weighInTime = weighIn.time;
  const onWeighInTime = (time: string | null) => onWeighIn({ ...weighIn, time });
  const { title, sections } = refuelText(refuel);
  const meals = refuel.kind === 'plan' ? refuel.plan.meals.filter((m) => m.items.length > 0) : [];
  return (
    <View style={styles.wrap}>
      <Text style={styles.heading}>{title}</Text>
      {refuel.kind === 'plan' ? (
        <View style={styles.card}>
          <TimeField
            label={t('Wann ist dein Wiegen? (freiwillig)')}
            value={weighInTime ?? ''}
            onChange={onWeighInTime}
            error={refuel.timeMismatch ? t('Diese Uhrzeit passt nicht zu deinem Wiegetag und den Stunden bis zum Kampf. Bitte prüf sie. So lange rechnet die App ohne Uhrzeit.') : undefined}
          />
          <Text style={styles.note}>
            {refuel.plan.weighInClock !== null
              ? t('Dein Kampf wäre dann etwa {0}. Alle Uhrzeiten sind ungefähr.', clockText(refuel.plan.weighInClock, refuel.plan.hours))
              : t('Mit der Uhrzeit zeigt dir die App echte Uhrzeiten und plant die Nacht genauer.')}
          </Text>
          {weighInTime !== null ? <Button title={t('Uhrzeit entfernen')} variant="secondary" onPress={() => onWeighInTime(null)} /> : null}
          <WeightField refuel={refuel} weighIn={weighIn} onWeighIn={onWeighIn} />
        </View>
      ) : null}
      {sections.map((s, i) => (
        <View key={i} style={[styles.card, s.warn && styles.warn]}>
          {s.title ? <Text style={styles.title}>{s.title}</Text> : null}
          {s.lines.map((l) => (
            <Text key={l} style={styles.text}>
              {s.lines.length > 1 ? '• ' : ''}
              {t(l)}
            </Text>
          ))}
        </View>
      ))}
      {meals.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.title}>{t('Beispiel: So kann dein Essen aussehen')}</Text>
          {meals.map((m) => (
            <View key={m.hour} style={styles.meal}>
              <Text style={styles.when}>
                {m.kind === 'snack' ? t('Snack') : t('Mahlzeit')} {whenText(m, refuel.kind === 'plan' ? refuel.plan.sleep : null, refuel.kind === 'plan' ? refuel.plan.weighInClock : null)}
              </Text>
              {m.items.map((x) => (
                <Text key={x.food.id} style={styles.text}>
                  {x.grams} g {t(x.food.name)}
                  {x.food.zustand === 'trocken' ? ` (${t('trocken gewogen')})` : x.food.gruppe === 'obst' ? ` (${t('ohne Schale')})` : x.food.zustand === 'roh' ? ` (${t('roh gewogen')})` : ''}
                </Text>
              ))}
            </View>
          ))}
          <Text style={styles.note}>{refuel.kind === 'plan' && refuel.plan.weighInClock !== null ? '' : `${t('Die Zeiten zählen ab dem Wiegen.')} `}
            {t('Iss große Portionen langsam oder teil sie auf. Du kannst Lebensmittel tauschen, wenn du andere besser verträgst. Hast du keinen Hunger, zwing dich nicht.')}</Text>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  wrap: { gap: 12 },
  heading: { fontSize: 20, fontWeight: '700', color: colors.text },
  card: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 20, paddingBottom: 4, gap: 8 },
  warn: { backgroundColor: colors.warnBg, borderTopWidth: 0, borderRadius: radius, padding: 16 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  text: { fontSize: 15, color: colors.text, lineHeight: 22 },
  meal: { gap: 2, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border },
  when: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
  note: { fontSize: 14, color: colors.textMuted, lineHeight: 19 },
}));
