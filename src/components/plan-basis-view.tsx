// Zeigt die berechneten Eckdaten: Machbarkeit, Kalorien/Makros, Gewichtskurve.

import { StyleSheet, Text, View } from 'react-native';

import { Section } from '@/components/form';
import { WEIGHTCUT_AVAILABLE } from '@/config/release';
import { SAFETY } from '@/config/safety-config';
import { MAX_RANGE_DISCLAIMER } from '@/config/weight-loss-config';
import type { PlanBasis } from '@/lib/calc/plan-basis';
import type { DayTargets } from '@/lib/calc/macros';
import { radius, themed, useColors, type Colors } from '@/theme';
import { num, showDate, showDayMonth, t } from '@/i18n';

const fmt = (n: number) => num(n, { maximumFractionDigits: 1 });
const fmt2 = (n: number) => num(n, { maximumFractionDigits: 2 });

/** „heute“, „morgen“ oder „in 5 Tagen“ (bzw. „vorbei“). */
export function daysLabel(days: number): string {
  if (days < 0) return 'vorbei';
  if (days === 0) return 'heute';
  if (days === 1) return 'morgen';
  return t('in {0} Tagen', days);
}

const statusOf = (colors: Colors) => ({
  ok: { title: t('Dein Ziel ist sicher erreichbar'), bg: colors.okBg, border: colors.okBorder, text: colors.okText },
  warning: { title: t('Machbar – aber nahe an der Grenze'), bg: colors.warnBg, border: colors.warnBorderStrong, text: colors.warnTitle },
  rejected: { title: t('So ist dein Ziel nicht sicher erreichbar'), bg: colors.errorBg, border: colors.error, text: colors.errorText },
});

function DayCard({ title, targets }: { title: string; targets: DayTargets }) {
  const styles = useStyles();
  return (
    <View style={styles.dayCard}>
      <Text style={styles.dayTitle}>{title}</Text>
      <Text style={styles.kcal}>{t('{0} kcal', num(targets.kcal))}</Text>
      <Text style={styles.macro}>{t('{0} g Eiweiß', targets.proteinG)}</Text>
      <Text style={styles.macro}>{t('{0} g Kohlenhydr.', targets.carbsG)}</Text>
      <Text style={styles.macro}>{t('{0} g Fett', targets.fatG)}</Text>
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
            <Text style={[styles.recsTitle, { color: s.text }]}>{t('Unsere Empfehlung:')}</Text>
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
          title={t('Kalorien & Makros pro Tag')}
          hint={
            basis.fromDiary && basis.targets.dailyDeficitKcal > 0
              ? t('Diese Woche, mit einem Defizit von {0} kcal pro Tag. Grundlage ist dein Gewichts-Tagebuch.', basis.targets.dailyDeficitKcal)
              : basis.targets.dailyDeficitKcal > 0
              ? t('In der ersten Woche, mit einem Defizit von {0} kcal pro Tag. Diät bis zum {1} – das Defizit wird jede Woche etwas kleiner, weil du leichter wirst.', basis.targets.dailyDeficitKcal, showDate(basis.dates.dietPhaseEnd))
              : basis.mode === 'loss'
                ? t('Keine Diät nötig – bis zur Kampfwoche Gewicht halten.')
                : t('Zum Gewicht halten.')
          }
        >
          <View style={styles.dayRow}>
            <DayCard title={t('Trainingstag')} targets={basis.targets.trainingDay} />
            <DayCard title={t('Ruhetag')} targets={basis.targets.restDay} />
          </View>
          <Text style={styles.small}>{t('Verbrauch: Grundumsatz {0} kcal · Ruhetag {1} kcal · Trainingstag {2} kcal. Nie weniger als {3} kcal pro Tag (Grundumsatz und genug Energie für den Körper neben dem Training).', basis.energy.bmr, basis.energy.restDayTdee, basis.energy.trainingDayTdee, basis.targets.kcalFloor)}</Text>
        </Section>
      ) : null}

      <Section title={t('Gewicht')}>
        <Row label={t('Jetzt → Ziel')} value={t('{0} kg → {1} kg', fmt(w.currentKg), fmt(w.targetKg))} />
        {basis.mode === 'loss' ? (
          <>
            {basis.status !== 'rejected' ? (
              <>
                <Row
                  label={t('Über Ernährung')}
                  value={w.dietLossKg > 0 ? t('{0} kg ({1} Wo., anfangs {2} kg/Wo.)', fmt(w.dietLossKg), w.dietWeeks, fmt2(w.weeklyRateKg)) : '–'}
                />
                {WEIGHTCUT_AVAILABLE && !basis.noFight ? (
                  <Row label={t('Akuter Cut (Kampfwoche)')} value={w.cutKg > 0 ? t('{0} kg ({1} %)', fmt(w.cutKg), fmt(w.cutPercent)) : '–'} />
                ) : null}
                {w.cutStages ? (
                  <Row label={t('Davon Wasser')} value={w.dehydrationPercent > 0 ? `${fmt(w.dehydrationPercent)} %` : t('keins')} />
                ) : null}
              </>
            ) : null}
            {!basis.noFight && !basis.limit.minor && basis.limit.errors.length === 0 ? (
              <>
                <Row
                  label={t('Sicher möglich (empfohlen)')}
                  value={t('{0} kg ({1} %)', fmt(w.limitRecommendedKg), fmt((w.limitRecommendedKg / w.currentKg) * 100))}
                />
                <Row
                  label={t('Grenze nach Studienlage')}
                  value={t('{0} kg ({1} %)', fmt(w.limitMaxKg), fmt((w.limitMaxKg / w.currentKg) * 100))}
                />
                <Text style={styles.small}>{t('Davon Ernährung bis {0} kg in {1} Wochen{2}. Körperfett {3} % ({4}), Mindestgewicht {5} kg.', fmt(basis.limit.chronic.maxKg), basis.limit.chronic.weeks, w.limitMaxKg > basis.limit.chronic.maxKg + 0.05
                    ? t(', akuter Cut bis {0} % in der Kampfwoche', fmt(basis.limit.acute.maxPercent))
                    : '', fmt(basis.limit.bodyFat.fraction * 100), basis.limit.bodyFat.measured ? t('gemessen') : t('geschätzt'), fmt(basis.limit.minWeightKg))}</Text>
              </>
            ) : null}
          </>
        ) : null}
        {basis.noFight ? (
          basis.mode === 'loss' && basis.status !== 'rejected' ? (
            <Row label={t('Ziel erreicht etwa')} value={showDate(basis.dates.weighIn)} />
          ) : null
        ) : (
          <Row label={t('Wiegen')} value={`${showDate(basis.dates.weighIn)} (${daysLabel(basis.daysToWeighIn)})`} />
        )}

        {basis.curve.length > 1 ? (
          <View style={styles.curve}>
            <Text style={styles.curveTitle}>{t('Gewichtskurve')}</Text>
            {basis.curve.map((p) => (
              <View key={p.date + (p.label ?? '')} style={styles.curveRow}>
                <Text style={styles.curveDate}>{showDayMonth(p.date)}</Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.bar,
                      { width: `${25 + ((p.weightKg - minWeight) / span) * 75}%` },
                      p.label === 'Beginn Kampfwoche' || p.label === 'Wiegen' ? styles.barAccent : null,
                    ]}
                  />
                </View>
                <Text style={styles.curveKg}>{t('{0} kg', fmt(p.weightKg))}</Text>
              </View>
            ))}
            {basis.curve.some((p) => p.label === 'Beginn Kampfwoche') ? (
              <Text style={styles.small}>{t('Grüne Balken: Kampfwoche mit akutem Cut bis zum Wiegen.')}</Text>
            ) : null}
          </View>
        ) : null}
      </Section>

      {basis.showMaxDisclaimer ? (
        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>⚠ {t(MAX_RANGE_DISCLAIMER)}</Text>
        </View>
      ) : null}

      {!SAFETY.reviewedByExpert ? (
        <Text style={styles.review}>{t('Hinweis für Tester: Die Grenzwerte sind vorsichtig gewählt, aber noch nicht von einer Fachperson geprüft.')}</Text>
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
