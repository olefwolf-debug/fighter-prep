// Gesamtansicht: der komplette Trainingsplan auf einen Blick – alle Monate als kleine Raster.
// Monate, die nur teilweise im Plan liegen, werden ganz gezeigt; Tage außerhalb des Plans sind blass.
// Antippen eines Tages → Tagesansicht, Antippen des Monatsnamens → Monatsansicht.

import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { WEEKDAY_SHORT } from '@/lib/calendar';
import { overviewMonths, phaseFrames, type CalendarDay } from '@/lib/plan-calendar';
import type { TrainingPhase } from '@/lib/training/phases';
import { themed } from '@/theme';

import { PhaseOutline } from './phase-outline';
import { dayNum, monthTitle } from './shared';
import { t } from '@/i18n';

/** Wochen liegen ohne Abstand untereinander, sonst hätte der Phasen-Rahmen Lücken. */
const ROW_HEIGHT = 26;
const SEG_RADIUS = 6;
/** Ab dieser Fensterbreite drei Monate nebeneinander, sonst zwei (Handy). */
const THREE_COLUMNS_FROM = 600;

function MiniMonth({
  year,
  month0,
  grid,
  phases,
  dayInfo,
  todayIso,
  onPickDay,
  onPickMonth,
  width,
}: {
  year: number;
  month0: number;
  grid: (string | null)[][];
  phases: TrainingPhase[];
  dayInfo: (iso: string) => CalendarDay;
  todayIso: string;
  onPickDay: (iso: string) => void;
  onPickMonth: (year: number, month0: number) => void;
  width: `${number}%`;
}) {
  const styles = useStyles();
  const title = monthTitle(year, month0);
  const frames = phaseFrames(grid, phases);
  return (
    <View style={{ width }}>
      <Pressable
        onPress={() => onPickMonth(year, month0)}
        role="button"
        aria-label={t('{0} – Monatsansicht öffnen', title)}
        style={({ pressed }) => [styles.monthHead, pressed && styles.pressed]}
      >
        <Text style={styles.monthTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.monthArrow}>›</Text>
      </Pressable>
      <View style={styles.headRow}>
        {WEEKDAY_SHORT.map((w) => (
          <Text key={w} style={styles.headCell}>
            {t(w).slice(0, 1)}
          </Text>
        ))}
      </View>
      {grid.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map((iso, c) => {
            if (!iso) return <View key={c} style={styles.cell} />;
            const day = dayInfo(iso);
            const frame = frames[r][c];
            const inPlan = day.phaseKey !== null;
            const label = `${dayNum(iso)}. ${title}${day.isFight ? t(', Kampftag') : day.isWeighIn ? t(', Wiegen') : ''}${
              inPlan && day.regular.length ? t(', dein Training') : ''
            }${
              inPlan ? (day.extra.length ? day.extra.length === 1 ? t(', 1 Zusatzeinheit') : t(', {0} Zusatzeinheiten', day.extra.length) : '') : t(', außerhalb des Plans')
            }`;
            return (
              <Pressable
                key={c}
                onPress={() => onPickDay(iso)}
                disabled={!inPlan}
                role="button"
                aria-label={label}
                style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
              >
                {frame ? <PhaseOutline frame={frame} line={1} radius={SEG_RADIUS} /> : null}
                <View style={[styles.num, day.isFight && styles.numFight, day.isWeighIn && styles.numWeigh]}>
                  <Text
                    style={[
                      styles.numText,
                      !inPlan && styles.numOutside,
                      iso === todayIso && styles.numToday,
                      day.isFight && styles.numTextFight,
                    ]}
                  >
                    {dayNum(iso)}
                  </Text>
                </View>
                <View style={styles.marks}>
                  {inPlan && day.regular.length > 0 ? <View style={[styles.mark, styles.markRegular]} /> : null}
                  {inPlan && day.extra.length > 0 ? <View style={[styles.mark, styles.markExtra]} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export function OverviewView({
  startIso,
  endIso,
  phases,
  dayInfo,
  todayIso,
  onPickDay,
  onPickMonth,
}: {
  startIso: string;
  endIso: string;
  phases: TrainingPhase[];
  dayInfo: (iso: string) => CalendarDay;
  todayIso: string;
  onPickDay: (iso: string) => void;
  onPickMonth: (year: number, month0: number) => void;
}) {
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const columns = width >= THREE_COLUMNS_FROM ? 3 : 2;
  const monthWidth: `${number}%` = columns === 3 ? '31.5%' : '48%';
  return (
    <View>
      <View style={styles.grid}>
        {overviewMonths(startIso, endIso).map((m) => (
          <MiniMonth
            key={`${m.year}-${m.month0}`}
            year={m.year}
            month0={m.month0}
            grid={m.grid}
            phases={phases}
            dayInfo={dayInfo}
            todayIso={todayIso}
            onPickDay={onPickDay}
            onPickMonth={onPickMonth}
            width={monthWidth}
          />
        ))}
      </View>
      <Text style={styles.key}>{t('Blasse Tage liegen außerhalb des Plans.')}</Text>
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 },
  monthHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4, paddingHorizontal: 2 },
  monthTitle: { fontSize: 13, fontWeight: '700', color: colors.text, flexShrink: 1 },
  monthArrow: { fontSize: 16, color: colors.textFaint, marginLeft: 4 },
  headRow: { marginVertical: 2, flexDirection: 'row' },
  headCell: { flex: 1, textAlign: 'center', fontSize: 9, fontWeight: '600', color: colors.textFaint },
  row: { flexDirection: 'row', height: ROW_HEIGHT, position: 'relative' },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  num: { width: 17, height: 17, borderRadius: 8.5, alignItems: 'center', justifyContent: 'center' },
  numFight: { backgroundColor: colors.text },
  numWeigh: { borderWidth: 1, borderColor: colors.text },
  numText: { fontSize: 10, color: colors.text },
  numOutside: { color: colors.textOutside },
  numToday: { fontWeight: '800', textDecorationLine: 'underline' },
  numTextFight: { color: colors.primaryText, fontWeight: '700' },
  // Gleiche Zeichen wie in der Monatsansicht, nur kleiner: umrandet = dein Training, gefüllt = Zusatzeinheit
  marks: { flexDirection: 'row', gap: 1, height: 5, marginBottom: 2 },
  mark: { width: 7, height: 5, borderRadius: 1.5 },
  markRegular: { borderWidth: 1, borderColor: colors.text },
  markExtra: { backgroundColor: colors.primary },
  key: { fontSize: 11, color: colors.textFaint, marginTop: 12 },
}));
