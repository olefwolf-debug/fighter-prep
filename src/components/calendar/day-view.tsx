// Tagesansicht: Wochenleiste zum Springen, dann der Tag mit Zeitachse (dein Training, nur umrandet)
// und den Zusatzeinheiten des Plans (petrol, mit allen Übungen). Rahmen in der Phasenfarbe.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ExtraItem } from '@/components/training-plan-view';
import { WEEKDAY_SHORT } from '@/lib/calendar';
import { dayHourRange, minutesOf, weekOf, type CalendarDay } from '@/lib/plan-calendar';
import { themed, useColors, usePhaseColor } from '@/theme';

import { dayNum, SessionBars } from './shared';
import { t } from '@/i18n';

const HOUR_HEIGHT = 44;

function WeekStrip({
  iso,
  dayInfo,
  todayIso,
  onPickDay,
}: {
  iso: string;
  dayInfo: (iso: string) => CalendarDay;
  todayIso: string;
  onPickDay: (iso: string) => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.strip}>
      {weekOf(iso).map((d, i) => {
        const info = dayInfo(d);
        const selected = d === iso;
        const inPlan = info.phaseKey !== null;
        return (
          <Pressable
            key={d}
            onPress={() => onPickDay(d)}
            disabled={!inPlan}
            role="button"
            aria-label={t('{0} {1}.', t(WEEKDAY_SHORT[i]), dayNum(d))}
            aria-selected={selected}
            style={styles.stripCell}
          >
            <Text style={styles.stripWd}>{t(WEEKDAY_SHORT[i])}</Text>
            <View style={[
                styles.stripNum,
                selected && styles.stripNumSelected,
                info.isFight && styles.stripFight,
                info.isWeighIn && !selected && styles.stripWeigh,
              ]}>
              <Text
                style={[
                  styles.stripNumText,
                  !inPlan && styles.outside,
                  d === todayIso && styles.today,
                  selected && styles.stripNumTextSelected,
                  info.isFight && styles.stripNumTextFight,
                ]}
              >
                {dayNum(d)}
              </Text>
            </View>
            {inPlan ? <SessionBars day={info} max={2} /> : <View style={{ height: 6 }} />}
          </Pressable>
        );
      })}
    </View>
  );
}

export function DayView({
  day,
  dayInfo,
  todayIso,
  onPickDay,
}: {
  day: CalendarDay;
  dayInfo: (iso: string) => CalendarDay;
  todayIso: string;
  onPickDay: (iso: string) => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const phaseColor = usePhaseColor();
  const color = day.phaseKey ? phaseColor(day.phaseKey) : colors.border;
  const { fromHour, toHour } = dayHourRange(day.regular);
  const hours = Array.from({ length: toHour - fromHour + 1 }, (_, i) => fromHour + i);
  return (
    <View style={styles.wrap}>
      <WeekStrip iso={day.iso} dayInfo={dayInfo} todayIso={todayIso} onPickDay={onPickDay} />

      <View style={[styles.card, { borderColor: color }]}>
        {day.phaseName ? <Text style={[styles.phase, { color }]}>{day.phaseName ? t(day.phaseName) : null}</Text> : null}
        {day.iso === todayIso ? <Text style={styles.todayTag}>{t('Heute')}</Text> : null}
        {day.isWeighIn ? <Text style={styles.marker}>{t('Wiegen')}</Text> : null}
        {day.isFight ? <Text style={styles.marker}>{t('Kampftag – viel Erfolg!')}</Text> : null}
        {day.phaseKey === null ? <Text style={styles.rest}>{t('Dieser Tag liegt außerhalb der Vorbereitung.')}</Text> : null}

        {day.phaseKey !== null ? (
          <>
            <Text style={styles.section}>{t('Dein Training')}</Text>
            {day.regular.length === 0 ? (
              <Text style={styles.rest}>{t('Kein reguläres Training.')}</Text>
            ) : (
              <View style={[styles.timeline, { height: (toHour - fromHour) * HOUR_HEIGHT }]}>
                {hours.map((h) => (
                  <View key={h} style={[styles.hourLine, { top: (h - fromHour) * HOUR_HEIGHT }]}>
                    <Text style={styles.hourText}>{String(h).padStart(2, '0')}:00</Text>
                    <View style={styles.hourRule} />
                  </View>
                ))}
                {day.regular.map((s) => {
                  const top = ((minutesOf(s.startTime) - fromHour * 60) / 60) * HOUR_HEIGHT;
                  const height = Math.max(24, (s.durationMin / 60) * HOUR_HEIGHT);
                  return (
                    <View key={s.id} style={[styles.block, { top, height }]}>
                      <Text style={styles.blockText} numberOfLines={height > 36 ? 2 : 1}>{`${t('{0} · {1} Min. · Intensität {2}', s.startTime, s.durationMin, s.intensity)}${s.type ? ` · ${s.type}` : ''}`}</Text>
                    </View>
                  );
                })}
              </View>
            )}

            <Text style={styles.section}>{t('Zusatzeinheiten aus deinem Plan')}</Text>
            {day.extra.length === 0 ? (
              <Text style={styles.rest}>{t('Keine Zusatzeinheit an diesem Tag.')}</Text>
            ) : (
              <>
                {day.extra.some((s) => !s.startTime) ? (
                  <Text style={styles.hint}>{t('Uhrzeit frei wählbar – am besten mit Abstand zu deinem Training.')}</Text>
                ) : null}
                {[...day.extra].sort((a, b) => (a.startTime || '99').localeCompare(b.startTime || '99')).map((s, i) => (
                  <ExtraItem key={`${day.iso}-${i}`} s={s} />
                ))}
              </>
            )}
          </>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  wrap: { gap: 12 },
  strip: { flexDirection: 'row' },
  stripCell: { flex: 1, alignItems: 'center', gap: 3 },
  stripWd: { fontSize: 11, fontWeight: '600', color: colors.textFaint },
  stripNum: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  stripNumSelected: { backgroundColor: colors.track },
  stripFight: { backgroundColor: colors.text },
  stripWeigh: { borderWidth: 1.5, borderColor: colors.text },
  stripNumText: { fontSize: 15, color: colors.text },
  stripNumTextSelected: { fontWeight: '800' },
  stripNumTextFight: { color: colors.primaryText, fontWeight: '700' },
  outside: { color: colors.textOutside },
  today: { fontWeight: '800', textDecorationLine: 'underline' },
  card: { borderWidth: 1.5, borderRadius: 12, padding: 14, gap: 8, backgroundColor: colors.card },
  phase: { fontSize: 12, fontWeight: '700', },
  todayTag: { fontSize: 13, fontWeight: '700', color: colors.text },
  marker: { fontSize: 16, fontWeight: '800', color: colors.text },
  section: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 6 },
  rest: { fontSize: 14, color: colors.textFaint, fontStyle: 'italic' },
  hint: { fontSize: 12, color: colors.textFaint },
  timeline: { position: 'relative', marginTop: 4, marginBottom: 8 },
  hourLine: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: -7 },
  hourText: { width: 40, fontSize: 11, color: colors.textFaint },
  hourRule: { flex: 1, height: 1, backgroundColor: colors.lineFaint },
  block: {
    position: 'absolute',
    left: 46,
    right: 0,
    backgroundColor: colors.card, // verdeckt die Stundenlinien
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.markMuted,
    paddingHorizontal: 8,
    paddingVertical: 4,
    justifyContent: 'center',
  },
  blockText: { fontSize: 12, color: colors.text },
}));
