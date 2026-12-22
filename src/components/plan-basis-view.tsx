// Zeigt die berechneten Eckdaten: Machbarkeit, Kalorien/Makros, Gewichtskurve.

import { StyleSheet, Text, View } from 'react-native';

import { Section } from '@/components/form';
import { SAFETY } from '@/config/safety-config';
import { MAX_RANGE_DISCLAIMER } from '@/config/weight-loss-config';
import type { PlanBasis } from '@/lib/calc/plan-basis';
import type { DayTargets } from '@/lib/calc/macros';
import { formatGermanDate } from '@/lib/profile-validation';
import { radius, themed, useColors, type Colors } from '@/theme';

const fmt = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 1 });
const fmt2 = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 2 });

/** „heute“, „morgen“ oder „in 5 Tagen“ (bzw. „vorbei“). */
export function daysLabel(days: number): string {
  if (days < 0) return 'vorbei';
  if (days === 0) return 'heute';
  if (days === 1) return 'morgen';
  return `in ${days} Tagen`;
}

const statusOf = (colors: Colors) => ({
  ok: { title: 'Dein Ziel ist sicher erreichbar', bg: colors.okBg, border: colors.okBorder, text: colors.okText },
  warning: { title: 'Machbar – aber nahe an der Grenze', bg: colors.warnBg, border: colors.warnBorderStrong, text: colors.warnTitle },
  rejected: { title: 'So ist dein Ziel nicht sicher erreichbar', bg: colors.errorBg, border: colors.error, text: colors.errorText },
});

function DayCard({ title, t }: { title: string; t: DayTargets }) {
  const styles = useStyles();
  return (
    <View style={styles.dayCard}>
      <Text style={styles.dayTitle}>{title}</Text>
      <Text style={styles.kcal}>{t.kcal.toLocaleString('de-DE')} kcal</Text>
      <Text style={styles.macro}>{t.proteinG} g Eiweiß</Text>
      <Text style={styles.macro}>{t.carbsG} g Kohlenhydr.</Text>
      <Text style={styles.macro}>{t.fatG} g Fett</Text>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export function PlanBasisView({ basis }: { basis: PlanBasis }) {
  const styles = useStyles();
  const colors = useColors();
  const s = statusOf(colors)[basis.status];
  const w = basis.weight;
  const minWeight = Math.min(...basis.curve.map((p) => p.weightKg));
  const maxWeight = Math.max(...basis.curve.map((p) => p.weightKg));
  const span = Math.max(0.1, maxWeight - minWeight);

  return (
    <>
      <View style={[styles.status, { backgroundColor: s.bg, borderColor: s.border }]}>
        <Text style={[styles.statusTitle, { color: s.text }]}>{s.title}</Text>
        {basis.messages.map((m, i) => (
          <Text key={i} style={[styles.statusText, { color: s.text }]}>
            {m.level === 'info' ? '• ' : '⚠ '}
            {m.text}
          </Text>
        ))}
        {basis.recommendations.length > 0 ? (
          <View style={styles.recs}>
            <Text style={[styles.recsTitle, { color: s.text }]}>Unsere Empfehlung:</Text>
            {basis.recommendations.map((r, i) => (
              <Text key={i} style={[styles.statusText, { color: s.text }]}>
                → {r}
              </Text>
            ))}
          </View>
        ) : null}
      </View>

      {basis.targets ? (
        <Section
          title="Kalorien & Makros pro Tag"
          hint={
            basis.fromDiary && basis.targets.dailyDeficitKcal > 0
              ? `Diese Woche, mit einem Defizit von ${basis.targets.dailyDeficitKcal} kcal pro Tag. Grundlage ist dein Gewichts-Tagebuch.`
              : basis.targets.dailyDeficitKcal > 0
              ? `In der ersten Woche, mit einem Defizit von ${basis.targets.dailyDeficitKcal} kcal pro Tag. Diät bis zum ${formatGermanDate(basis.dates.dietPhaseEnd)} – das Defizit wird jede Woche etwas kleiner, weil du leichter wirst.`
              : basis.mode === 'loss'
                ? 'Keine Diät nötig – bis zur Kampfwoche Gewicht halten.'
                : 'Zum Gewicht halten.'
          }
        >
          <View style={styles.dayRow}>
            <DayCard title="Trainingstag" t={basis.targets.trainingDay} />
            <DayCard title="Ruhetag" t={basis.targets.restDay} />
          </View>
          <Text style={styles.small}>
            Verbrauch: Grundumsatz {basis.energy.bmr} kcal · Ruhetag {basis.energy.restDayTdee} kcal · Trainingstag{' '}
            {basis.energy.trainingDayTdee} kcal. Nie weniger als {basis.targets.kcalFloor} kcal pro Tag (Grundumsatz und genug Energie für den Körper neben dem Training).
          </Text>
        </Section>
      ) : null}

      <Section title="Gewicht">
        <Row label="Jetzt → Ziel" value={`${fmt(w.currentKg)} kg → ${fmt(w.targetKg)} kg`} />
        {basis.mode === 'loss' ? (
          <>
            {basis.status !== 'rejected' ? (
              <>
                <Row
                  label="Über Ernährung"
                  value={w.dietLossKg > 0 ? `${fmt(w.dietLossKg)} kg (${w.dietWeeks} Wo., anfangs ${fmt2(w.weeklyRateKg)} kg/Wo.)` : '–'}
                />
                {!basis.noFight ? (
                  <Row label="Akuter Cut (Kampfwoche)" value={w.cutKg > 0 ? `${fmt(w.cutKg)} kg (${fmt(w.cutPercent)} %)` : '–'} />
                ) : null}
                {w.cutStages ? (
                  <Row label="Davon Wasser" value={w.dehydrationPercent > 0 ? `${fmt(w.dehydrationPercent)} %` : 'keins'} />
                ) : null}
              </>
            ) : null}
            {!basis.noFight && !basis.limit.minor && basis.limit.errors.length === 0 ? (
              <>
                <Row
                  label="Sicher möglich (empfohlen)"
                  value={`${fmt(w.limitRecommendedKg)} kg (${fmt((w.limitRecommendedKg / w.currentKg) * 100)} %)`}
                />
                <Row
                  label="Grenze nach Studienlage"
                  value={`${fmt(w.limitMaxKg)} kg (${fmt((w.limitMaxKg / w.currentKg) * 100)} %)`}
                />
                <Text style={styles.small}>
                  Davon Ernährung bis {fmt(basis.limit.chronic.maxKg)} kg in {basis.limit.chronic.weeks} Wochen
                  {w.limitMaxKg > basis.limit.chronic.maxKg + 0.05
                    ? `, akuter Cut bis ${fmt(basis.limit.acute.maxPercent)} % in der Kampfwoche`
                    : ''}
                  . Körperfett {fmt(basis.limit.bodyFat.fraction * 100)} %
                  {basis.limit.bodyFat.measured ? ' (gemessen)' : ' (geschätzt)'}, Mindestgewicht{' '}
                  {fmt(basis.limit.minWeightKg)} kg.
                </Text>
              </>
            ) : null}
          </>
        ) : null}
        {basis.noFight ? (
          basis.mode === 'loss' && basis.status !== 'rejected' ? (
            <Row label="Ziel erreicht etwa" value={formatGermanDate(basis.dates.weighIn)} />
          ) : null
        ) : (
          <Row label="Wiegen" value={`${formatGermanDate(basis.dates.weighIn)} (${daysLabel(basis.daysToWeighIn)})`} />
        )}

        {basis.curve.length > 1 ? (
          <View style={styles.curve}>
            <Text style={styles.curveTitle}>Gewichtskurve</Text>
            {basis.curve.map((p) => (
              <View key={p.date + (p.label ?? '')} style={styles.curveRow}>
                <Text style={styles.curveDate}>{formatGermanDate(p.date).slice(0, 6)}</Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.bar,
                      { width: `${25 + ((p.weightKg - minWeight) / span) * 75}%` },
                      p.label === 'Beginn Kampfwoche' || p.label === 'Wiegen' ? styles.barAccent : null,
                    ]}
                  />
                </View>
                <Text style={styles.curveKg}>{fmt(p.weightKg)} kg</Text>
              </View>
            ))}
            {basis.curve.some((p) => p.label === 'Beginn Kampfwoche') ? (
              <Text style={styles.small}>Grüne Balken: Kampfwoche mit akutem Cut bis zum Wiegen.</Text>
            ) : null}
          </View>
        ) : null}
      </Section>

      {basis.showMaxDisclaimer ? (
        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>⚠ {MAX_RANGE_DISCLAIMER}</Text>
        </View>
      ) : null}

      {!SAFETY.reviewedByExpert ? (
        <Text style={styles.review}>
          Hinweis für Tester: Die Grenzwerte sind vorsichtig gewählt, aber noch nicht von einer Fachperson geprüft.
        </Text>
      ) : null}
    </>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  status: { borderWidth: 1, borderRadius: radius, padding: 16, gap: 6 },
  disclaimer: { borderWidth: 1, borderColor: colors.warnBorderStrong, backgroundColor: colors.warnBg, borderRadius: radius, padding: 12 },
  disclaimerText: { fontSize: 14, color: colors.warnTitle, lineHeight: 19 },
  statusTitle: { fontSize: 18, fontWeight: '700' },
  statusText: { fontSize: 14, lineHeight: 20 },
  recs: { marginTop: 6, gap: 4 },
  recsTitle: { fontSize: 14, fontWeight: '700' },
  dayRow: { flexDirection: 'row', gap: 10 },
  dayCard: { flex: 1, backgroundColor: colors.cardInset, borderRadius: 10, padding: 12, gap: 2 },
  dayTitle: { fontSize: 14, color: colors.textMuted, fontWeight: '600' },
  kcal: { fontSize: 22, fontWeight: '700', color: colors.text, marginBottom: 4 },
  macro: { fontSize: 14, color: colors.text },
  small: { fontSize: 12, color: colors.textFaint, lineHeight: 17 },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowLabel: { fontSize: 15, color: colors.textMuted },
  rowValue: { fontSize: 15, color: colors.text, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  curve: { marginTop: 8, gap: 4 },
  curveTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 4 },
  curveRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  curveDate: { width: 48, fontSize: 14, color: colors.textMuted },
  barTrack: { flex: 1, height: 10 },
  bar: { height: 10, borderRadius: 5, backgroundColor: colors.markMuted },
  barAccent: { backgroundColor: colors.primary },
  curveKg: { width: 64, fontSize: 14, color: colors.text, textAlign: 'right' },
  review: { fontSize: 12, color: colors.textFaint, textAlign: 'center', fontStyle: 'italic' },
}));
