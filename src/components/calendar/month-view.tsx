// Monatsansicht: Raster Mo–So, jede Phase mit einem Rahmen um ihren ganzen Zeitraum, Einheiten als kleine Striche.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { WEEKDAY_SHORT } from '@/lib/calendar';
import { monthIsoGrid, phaseFrames, type CalendarDay } from '@/lib/plan-calendar';
import type { TrainingPhase } from '@/lib/training/phases';
import { themed } from '@/theme';

import { PhaseOutline } from './phase-outline';
import { dayNum, SessionBars } from './shared';
import { t } from '@/i18n';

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
  const grid = monthIsoGrid(year, month0);
  const frames = phaseFrames(grid, phases);
  return (
    <View>
      <View style={styles.headRow}>
        {WEEKDAY_SHORT.map((w) => (
          <Text key={w} style={styles.headCell}>
            {t(w)}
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
            const isToday = iso === todayIso;
            const label = `${dayNum(iso)}.${day.isFight ? t(', Kampftag') : day.isWeighIn ? t(', Wiegen') : ''}${
              inPlan ? t(', {0} Einheiten', day.regular.length + day.extra.length) : ''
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
                {frame ? <PhaseOutline frame={frame} line={1.5} radius={SEG_RADIUS} /> : null}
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
