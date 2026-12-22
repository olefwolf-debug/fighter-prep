// Gemeinsame Bausteine und Texte der Kalenderansicht.

import { StyleSheet, Text, View } from 'react-native';

import { MONTH_NAMES, WEEKDAY_SHORT } from '@/lib/calendar';
import type { CalendarDay } from '@/lib/plan-calendar';
import type { TrainingPhase } from '@/lib/training/phases';
import { themed, usePhaseColor } from '@/theme';
import { t } from '@/i18n';

const parts = (iso: string) => iso.split('-').map(Number) as [number, number, number];
export const dayNum = (iso: string) => parts(iso)[2];
/** 0 = Montag */
export const weekdayIndex = (iso: string) => {
  const [y, m, d] = parts(iso);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
};
export const shortDate = (iso: string) => {
  const [, m, d] = parts(iso);
  return t('{0}.{1}.', d, m);
};
export const monthTitle = (year: number, month0: number) => {
  const month = t(MONTH_NAMES[month0]);
  return `${month[0].toUpperCase()}${month.slice(1)} ${year}`;
};
export const longDayTitle = (iso: string) => {
  const [y, m, d] = parts(iso);
  return t('{0}, {1}. {2} {3}', t(WEEKDAY_SHORT[weekdayIndex(iso)]), d, t(MONTH_NAMES[m - 1]), y);
};
export const weekTitle = (days: string[]) => {
  const [y1, m1, d1] = parts(days[0]);
  const [y2, m2, d2] = parts(days[6]);
  const mon = (m: number) => t(MONTH_NAMES[m - 1]).slice(0, 3);
  if (m1 === m2) return t('{0}.–{1}. {2} {3}', d1, d2, mon(m2), y2);
  if (y1 === y2) return t('{0}. {1} – {2}. {3} {4}', d1, mon(m1), d2, mon(m2), y2);
  return t('{0}. {1} {2} – {3}. {4} {5}', d1, mon(m1), y1, d2, mon(m2), y2);
};

/** Kleine Striche pro Einheit (wie die Punkte im Handykalender): nur umrandet = dein Training, petrol gefüllt = Zusatzeinheit. */
export function SessionBars({ day, max = 3 }: { day: CalendarDay; max?: number }) {
  const styles = useStyles();
  const bars = [...day.regular.map(() => 'r' as const), ...day.extra.map(() => 'e' as const)];
  const shown = bars.slice(0, max);
  return (
    <View style={styles.bars}>
      {shown.map((b, i) => (
        <View key={i} style={[styles.bar, b === 'r' ? styles.barRegular : styles.barExtra]} />
      ))}
      {bars.length > max ? <Text style={styles.barMore}>+{bars.length - max}</Text> : null}
    </View>
  );
}

/** Erklärung der Farben unter dem Kalender – nur Phasen, die im Plan vorkommen. */
export function Legend({ phases, hasFight }: { phases: TrainingPhase[]; hasFight: boolean }) {
  const styles = useStyles();
  const phaseColor = usePhaseColor();
  return (
    <View style={styles.legend}>
      <View style={styles.legendRow}>
        {phases.map((p) => (
          <View key={p.key} style={styles.legendItem}>
            <View style={[styles.legendBox, { borderColor: phaseColor(p.key) }]} />
            <Text style={styles.legendText}>{t(p.name)}</Text>
          </View>
        ))}
      </View>
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.bar, styles.barRegular]} />
          <Text style={styles.legendText}>{t('Dein Training')}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.bar, styles.barExtra]} />
          <Text style={styles.legendText}>{t('Zusatzeinheit')}</Text>
        </View>
        {hasFight ? (
          <>
            <View style={styles.legendItem}>
              <View style={styles.fightDot} />
              <Text style={styles.legendText}>{t('Kampftag')}</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={styles.weighDot} />
              <Text style={styles.legendText}>{t('Wiegen')}</Text>
            </View>
          </>
        ) : null}
      </View>
      <Text style={styles.hint}>{t('Tippe auf einen Tag für Details. Mit zwei Fingern auf- oder zuziehen zum Zoomen.')}</Text>
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  bars: { flexDirection: 'row', gap: 2, alignItems: 'center', justifyContent: 'center', minHeight: 6 },
  bar: { width: 10, height: 6, borderRadius: 2 },
  barRegular: { borderWidth: 1, borderColor: colors.markMuted },
  barExtra: { backgroundColor: colors.primary },
  barMore: { fontSize: 9, color: colors.textFaint },
  legend: { gap: 8, paddingTop: 4 },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendBox: { width: 16, height: 12, borderWidth: 2, borderRadius: 4 },
  legendText: { fontSize: 12, color: colors.textMuted },
  fightDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.text },
  weighDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 1.5, borderColor: colors.text },
  hint: { fontSize: 12, color: colors.textFaint },
}));
