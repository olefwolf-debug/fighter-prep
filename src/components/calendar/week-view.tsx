// Wochenansicht: 7 Tage untereinander mit echten Daten. Tage derselben Phase sind gemeinsam
// in der Phasenfarbe umrandet; die Einheiten bleiben grau (dein Training) bzw. petrol (Zusatzeinheit).

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { WEEKDAY_SHORT } from '@/lib/calendar';
import type { CalendarDay } from '@/lib/plan-calendar';
import { themed, usePhaseColor } from '@/theme';

import { shortDate, weekdayIndex } from './shared';
import { t } from '@/i18n';

/** Aufeinanderfolgende Tage mit derselben Phase (oder ohne Phase) zusammenfassen. */
function groupByPhase(days: CalendarDay[]): CalendarDay[][] {
  const groups: CalendarDay[][] = [];
  for (const d of days) {
    const last = groups[groups.length - 1];
    if (last && last[0].phaseKey === d.phaseKey) last.push(d);
    else groups.push([d]);
  }
  return groups;
}

function DayRow({ day, todayIso, onPick }: { day: CalendarDay; todayIso: string; onPick: (iso: string) => void }) {
  const styles = useStyles();
  const inPlan = day.phaseKey !== null;
  const empty = day.regular.length === 0 && day.extra.length === 0 && !day.isFight && !day.isWeighIn;
  return (
    <Pressable
      onPress={() => onPick(day.iso)}
      disabled={!inPlan}
      role="button"
      aria-label={t('{0} {1} öffnen', t(WEEKDAY_SHORT[weekdayIndex(day.iso)]), shortDate(day.iso))}
      style={({ pressed }) => [styles.day, pressed && styles.pressed]}
    >
      <View style={styles.dateCol}>
        <Text style={[styles.wd, day.iso === todayIso && styles.today]}>{t(WEEKDAY_SHORT[weekdayIndex(day.iso)])}</Text>
        <Text style={[styles.date, day.iso === todayIso && styles.today]}>{shortDate(day.iso)}</Text>
      </View>
      <View style={styles.body}>
        {!inPlan ? <Text style={styles.outside}>{t('außerhalb der Vorbereitung')}</Text> : null}
        {day.isWeighIn ? <Text style={styles.marker}>{t('Wiegen')}</Text> : null}
        {day.isFight ? <Text style={styles.marker}>{t('Kampftag')}</Text> : null}
        {inPlan && empty ? <Text style={styles.rest}>{t('Ruhetag')}</Text> : null}
        {day.regular.map((s) => (
          <View key={s.id} style={styles.regular}>
            <Text style={styles.regularText} numberOfLines={1}>{`${t('{0} · {1} Min.', s.startTime, s.durationMin)}${s.type ? ` · ${s.type}` : ''}`}</Text>
          </View>
        ))}
        {day.extra.map((s, i) => (
          <View key={i} style={styles.extra}>
            <Text style={styles.extraText} numberOfLines={1}>
              {t(s.title)}
            </Text>
            <Text style={styles.extraMeta}>{`${s.startTime ? `${s.startTime} · ` : ''}${t('{0} Min.', s.durationMin)}`}</Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

export function WeekView({ days, todayIso, onPickDay }: { days: CalendarDay[]; todayIso: string; onPickDay: (iso: string) => void }) {
  const styles = useStyles();
  const phaseColor = usePhaseColor();
  return (
    <View style={styles.wrap}>
      {groupByPhase(days).map((group) => {
        const key = group[0].phaseKey;
        return (
          <View
            key={group[0].iso}
            style={[styles.group, key ? { borderColor: phaseColor(key) } : styles.groupOutside]}
          >
            {key ? <Text style={[styles.groupLabel, { color: phaseColor(key) }]}>{group[0].phaseName ? t(group[0].phaseName) : null}</Text> : null}
            {group.map((d) => (
              <DayRow key={d.iso} day={d} todayIso={todayIso} onPick={onPickDay} />
            ))}
          </View>
        );
      })}
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  wrap: { gap: 8 },
  group: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
  groupOutside: { borderColor: 'transparent' },
  groupLabel: { fontSize: 12, fontWeight: '700', paddingTop: 2 },
  day: { flexDirection: 'row', gap: 10, paddingVertical: 7 },
  pressed: { opacity: 0.6 },
  dateCol: { width: 40 },
  wd: { fontSize: 14, fontWeight: '700', color: colors.text },
  date: { fontSize: 12, color: colors.textFaint },
  today: { color: colors.text, textDecorationLine: 'underline' },
  body: { flex: 1, gap: 4, justifyContent: 'center' },
  outside: { fontSize: 13, color: colors.textFaint, fontStyle: 'italic' },
  rest: { fontSize: 13, color: colors.textFaint, fontStyle: 'italic' },
  marker: { fontSize: 14, fontWeight: '800', color: colors.text },
  regular: { backgroundColor: colors.cardInset, borderRadius: 6, paddingVertical: 4, paddingHorizontal: 8 },
  regularText: { fontSize: 13, color: colors.textMuted },
  extra: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  extraText: { fontSize: 13, fontWeight: '700', color: colors.text, flexShrink: 1 },
  extraMeta: { fontSize: 12, color: colors.textMuted, flexShrink: 0 },
}));
