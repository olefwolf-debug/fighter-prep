// Monatsansicht: Raster Mo–So, Phasen-Zeiträume nur dezent umrandet, Einheiten als kleine Striche.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { WEEKDAY_SHORT } from '@/lib/calendar';
import { monthIsoGrid, phaseSegments, type CalendarDay } from '@/lib/plan-calendar';
import type { TrainingPhase } from '@/lib/training/phases';
import { themed, usePhaseColor } from '@/theme';

import { dayNum, SessionBars } from './shared';

const ROW_HEIGHT = 58;
const SEG_RADIUS = 10;

export function MonthView({
  year,
  month0,
  phases,
  dayInfo,
  todayIso,
  selectedIso,
  onPickDay,
}: {
  year: number;
  month0: number;
  phases: TrainingPhase[];
  dayInfo: (iso: string) => CalendarDay;
  todayIso: string;
  selectedIso: string;
  onPickDay: (iso: string) => void;
}) {
  const styles = useStyles();
  const phaseColor = usePhaseColor();
  const grid = monthIsoGrid(year, month0);
  return (
    <View>
      <View style={styles.headRow}>
        {WEEKDAY_SHORT.map((w) => (
          <Text key={w} style={styles.headCell}>
            {w}
          </Text>
        ))}
      </View>
      {grid.map((row, r) => (
        <View key={r} style={styles.row}>
          {/* Phasen-Umrandung hinter den Tagen: nur Rahmen, keine Füllung */}
          {phaseSegments(row, phases).map((seg) => (
            <View
              key={`${seg.phaseKey}-${seg.startCol}`}
              style={[
                styles.segment,
                {
                  left: `${(seg.startCol / 7) * 100}%`,
                  width: `${(seg.length / 7) * 100}%`,
                  borderColor: phaseColor(seg.phaseKey),
                  borderLeftWidth: seg.opensLeft ? 1.5 : 0,
                  borderRightWidth: seg.closesRight ? 1.5 : 0,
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
            const isToday = iso === todayIso;
            const label = `${dayNum(iso)}.${day.isFight ? ', Kampftag' : day.isWeighIn ? ', Wiegen' : ''}${
              inPlan ? `, ${day.regular.length + day.extra.length} Einheiten` : ''
            }`;
            return (
              <Pressable
                key={c}
                onPress={() => onPickDay(iso)}
                disabled={!inPlan}
                role="button"
                aria-label={label}
                style={({ pressed }) => [styles.cell, pressed && styles.cellPressed]}
              >
                <View
                  style={[
                    styles.num,
                    day.isFight && styles.numFight,
                    day.isWeighIn && styles.numWeigh,
                    iso === selectedIso && !day.isFight && !day.isWeighIn && styles.numSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.numText,
                      !inPlan && styles.numOutside,
                      isToday && styles.numToday,
                      day.isFight && styles.numTextFight,
                    ]}
                  >
                    {dayNum(iso)}
                  </Text>
                </View>
                {inPlan ? <SessionBars day={day} /> : null}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  headRow: { flexDirection: 'row', paddingBottom: 6 },
  headCell: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '600', color: colors.textFaint },
  row: { flexDirection: 'row', height: ROW_HEIGHT, position: 'relative' },
  segment: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    borderTopWidth: 1.5,
    borderBottomWidth: 1.5,
    pointerEvents: 'none',
  },
  cell: { flex: 1, alignItems: 'center', paddingTop: 8, gap: 4 },
  cellPressed: { opacity: 0.6 },
  num: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  numSelected: { backgroundColor: colors.cardInset },
  numFight: { backgroundColor: colors.text },
  numWeigh: { borderWidth: 1.5, borderColor: colors.text },
  numText: { fontSize: 15, color: colors.text },
  numOutside: { color: colors.textOutside },
  numToday: { fontWeight: '800', textDecorationLine: 'underline' },
  numTextFight: { color: colors.primaryText, fontWeight: '700' },
}));
