// Kleine Grafik: geplantes Gewicht (graue Linie) und eingetragene Gewichte (petrolfarbene Punkte). Nur Views, kein Zusatzpaket.
// Alle Werte stehen zusätzlich als Liste auf dem Bildschirm.

import { StyleSheet, Text, View } from 'react-native';

import { formatGermanDate } from '@/lib/profile-validation';
import type { WeightEntry } from '@/lib/weight/diary';
import { addDays, daysBetween } from '@/lib/weight/progress';
import { themed } from '@/theme';

const HEIGHT = 150;
const DOT = 8;
const kg1 = (n: number) => n.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function WeightChart({ from, to, entries, planned }: { from: string; to: string; entries: WeightEntry[]; planned: ((iso: string) => number | null) | null }) {
  const styles = useStyles();
  const days = Math.max(1, daysBetween(from, to));
  const shown = entries.filter((e) => e.date >= from && e.date <= to);
  // Ein kurzer Strich pro Tag ergibt die Linie.
  const line = planned
    ? Array.from({ length: days + 1 }, (_, n) => ({ n, kg: planned(addDays(from, n)) })).filter((p): p is { n: number; kg: number } => p.kg !== null)
    : [];
  const all = [...shown.map((e) => e.kg), ...line.map((p) => p.kg)];
  if (all.length === 0) return null;
  const min = Math.floor(Math.min(...all) - 0.2);
  const max = Math.ceil(Math.max(...all) + 0.2);
  const y = (kg: number) => ((kg - min) / (max - min)) * HEIGHT;
  const x = (n: number) => `${(n / days) * 100}%` as const;

  return (
    <View
      accessible
      role="img"
      aria-label={`Gewicht vom ${formatGermanDate(from)} bis ${formatGermanDate(to)}. Die einzelnen Werte stehen in der Liste darunter.`}
    >
      <View style={styles.row}>
        <View style={styles.axis}>
          <Text style={styles.axisText}>{kg1(max)}</Text>
          <Text style={styles.axisText}>{kg1((min + max) / 2)}</Text>
          <Text style={styles.axisText}>{kg1(min)}</Text>
        </View>
        <View style={styles.plot}>
          {[0, 0.5, 1].map((f) => (
            <View key={f} style={[styles.grid, { bottom: f * HEIGHT }]} />
          ))}
          {line.map((p) => (
            <View key={`p${p.n}`} style={[styles.plan, { left: x(p.n), bottom: y(p.kg) - 1 }]} />
          ))}
          {shown.map((e) => (
            <View key={e.date} style={[styles.dot, { left: x(daysBetween(from, e.date)), bottom: y(e.kg) - DOT / 2 }]} />
          ))}
        </View>
      </View>
      <View style={styles.dates}>
        <Text style={styles.axisText}>{formatGermanDate(from).slice(0, 6)}</Text>
        <Text style={styles.axisText}>{formatGermanDate(to).slice(0, 6)}</Text>
      </View>
      <View style={styles.legend}>
        <View style={styles.legendDot} />
        <Text style={styles.legendText}>Eingetragen (kg)</Text>
        {line.length > 0 ? (
          <>
            <View style={styles.legendLine} />
            <Text style={styles.legendText}>Geplant</Text>
          </>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, paddingVertical: 6 },
  axis: { width: 36, height: HEIGHT, justifyContent: 'space-between', alignItems: 'flex-end' },
  axisText: { fontSize: 12, lineHeight: 14, color: colors.textFaint },
  plot: { flex: 1, height: HEIGHT, marginRight: 6 },
  grid: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: colors.track },
  plan: { position: 'absolute', width: 4, height: 2, marginLeft: -2, backgroundColor: colors.textFaint },
  dot: { position: 'absolute', width: DOT, height: DOT, marginLeft: -DOT / 2, borderRadius: DOT / 2, backgroundColor: colors.primary },
  dates: { flexDirection: 'row', justifyContent: 'space-between', paddingLeft: 46 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  legendDot: { width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: colors.primary },
  legendLine: { width: 16, height: 2, backgroundColor: colors.textFaint, marginLeft: 10 },
  legendText: { fontSize: 12, color: colors.textMuted },
}));
