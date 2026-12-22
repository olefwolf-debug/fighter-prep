// Gesamtansicht: der komplette Trainingsplan auf einen Blick – alle Monate als kleine Raster.
// Monate, die nur teilweise im Plan liegen, werden ganz gezeigt; Tage außerhalb des Plans sind blass.
// Antippen eines Tages → Tagesansicht, Antippen des Monatsnamens → Monatsansicht.

import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { WEEKDAY_SHORT } from '@/lib/calendar';
import { overviewMonths, phaseSegments, type CalendarDay } from '@/lib/plan-calendar';
import type { TrainingPhase } from '@/lib/training/phases';
import { themed, usePhaseColor } from '@/theme';

import { dayNum, monthTitle } from './shared';

const ROW_HEIGHT = 24;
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
  const phaseColor = usePhaseColor();
  const title = monthTitle(year, month0);
  return (
    <View style={[styles.month, { width }]}>
      <Pressable
        onPress={() => onPickMonth(year, month0)}
        role="button"
        aria-label={`${title} – Monatsansicht öffnen`}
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
            {w.slice(0, 1)}
          </Text>
        ))}
      </View>
      {grid.map((row, r) => (
        <View key={r} style={styles.row}>
          {phaseSegments(row, phases).map((seg) => (
            <View
              key={`${seg.phaseKey}-${seg.startCol}`}
              style={[
                styles.segment,
                {
                  left: `${(seg.startCol / 7) * 100}%`,
                  width: `${(seg.length / 7) * 100}%`,
                  borderColor: phaseColor(seg.phaseKey),
                  borderLeftWidth: seg.opensLeft ? 1 : 0,
                  borderRightWidth: seg.closesRight ? 1 : 0,
                  borderTopLeftRadius: seg.opensLeft ? SEG_RADIUS : 0,
                  borderBottomLeftRadius: seg.opensLeft ? SEG_RADIUS : 0,
                  borderTopRightRadius: seg.closesRight ? SEG_RADIUS : 0,
                  borderBottomRightRadius: seg.closesRight ? SEG_RADIUS : 0,
                },
              ]}
            />
          ))}
          {row.map((iso, c) => {
            if (!iso) return <View key={c} style={styles.cell} />;
            const day = dayInfo(iso);
            const inPlan = day.phaseKey !== null;
            const label = `${dayNum(iso)}. ${title}${day.isFight ? ', Kampftag' : day.isWeighIn ? ', Wiegen' : ''}${
              inPlan ? (day.extra.length ? `, ${day.extra.length} Zusatzeinheit${day.extra.length > 1 ? 'en' : ''}` : '') : ', außerhalb des Plans'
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
                <View style={[styles.dot, inPlan && day.extra.length > 0 && styles.dotExtra]} />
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
      <View style={styles.key}>
        <View style={[styles.dot, styles.dotExtra]} />
        <Text style={styles.keyText}>= Tag mit Zusatzeinheit · blasse Tage liegen außerhalb des Plans</Text>
      </View>
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 },
  month: { gap: 2 },
  monthHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4, paddingHorizontal: 2 },
  monthTitle: { fontSize: 13, fontWeight: '700', color: colors.text, flexShrink: 1 },
  monthArrow: { fontSize: 16, color: colors.textFaint, marginLeft: 4 },
  headRow: { flexDirection: 'row' },
  headCell: { flex: 1, textAlign: 'center', fontSize: 9, fontWeight: '600', color: colors.textFaint },
  row: { flexDirection: 'row', height: ROW_HEIGHT, position: 'relative' },
  segment: { position: 'absolute', top: 1, bottom: 1, borderTopWidth: 1, borderBottomWidth: 1, pointerEvents: 'none' },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1 },
  pressed: { opacity: 0.6 },
  num: { width: 17, height: 17, borderRadius: 8.5, alignItems: 'center', justifyContent: 'center' },
  numFight: { backgroundColor: colors.text },
  numWeigh: { borderWidth: 1, borderColor: colors.text },
  numText: { fontSize: 10, color: colors.text },
  numOutside: { color: colors.textOutside },
  numToday: { fontWeight: '800', textDecorationLine: 'underline' },
  numTextFight: { color: colors.primaryText, fontWeight: '700' },
  dot: { width: 3, height: 3, borderRadius: 1.5 },
  dotExtra: { backgroundColor: colors.primary },
  key: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  keyText: { fontSize: 11, color: colors.textFaint, flexShrink: 1 },
}));
