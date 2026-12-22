// Zeigt den Trainingsplan: Phase auswählen, dann die Wochenvorlage Tag für Tag.

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CalendarButton } from '@/components/calendar/calendar-icon';
import { Chip } from '@/components/form';
import { phaseDurationLabel, type FightDays, type TrainingPhase } from '@/lib/training/phases';
import { exerciseDisplay } from '@/lib/training/exercise-dose';
import { isLegacyExercise, type AnyExercise, type DisplayPlan, type DisplaySession } from '@/lib/training/plan-schema';
import { SESSION_KIND_LABEL } from '@/lib/training/session-kinds';
import { radius, themed, usePhaseColor } from '@/theme';
import { WEEKDAYS, type TrainingSession } from '@/types/profile';
import { showDate, showDayMonth, t } from '@/i18n';

function currentPhaseIndex(phases: TrainingPhase[], todayIso: string): number {
  const i = phases.findIndex((p) => todayIso >= p.startIso && todayIso <= p.endIso);
  return i >= 0 ? i : 0;
}

function RegularItem({ s }: { s: TrainingSession }) {
  const styles = useStyles();
  return (
    <View style={styles.regular}>
      <Text style={styles.regularText}>{`${t('Dein Training · {0} Uhr · {1} Min. · Intensität {2}', s.startTime, s.durationMin, s.intensity)}${s.type ? ` · ${s.type}` : ''}`}</Text>
    </View>
  );
}

/** Eine Übung: Name und Dosierung; antippen zeigt Ausführung und Technik aus der Bibliothek. */
function ExerciseRow({ e }: { e: AnyExercise }) {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  if (isLegacyExercise(e)) {
    return (
      <View style={styles.exercise}>
        <Text style={styles.exName}>• {e.name}</Text>
        {e.dose ? <Text style={styles.exDose}>{e.dose}</Text> : null}
      </View>
    );
  }
  const d = exerciseDisplay(e);
  return (
    <Pressable onPress={() => setOpen((o) => !o)} role="button" aria-expanded={open} style={styles.exercise} hitSlop={4}>
      <View style={styles.exHead}>
        <Text style={styles.exName}>• {t(d.name)}</Text>
        {d.exercise ? <Text style={styles.exToggle}>{open ? t('weniger') : t('Wie geht das?')}</Text> : null}
      </View>
      <Text style={styles.exDose}>{d.dose}</Text>
      <Text style={styles.exMethod}>{t(d.method)}</Text>
      {open && d.exercise ? (
        <View style={styles.exDetails}>
          <Text style={styles.exText}>{t(d.exercise.ausfuehrung)}</Text>
          {d.exercise.technik.map((cue, i) => (
            <Text key={i} style={styles.exText}>
              ✓ {t(cue)}
            </Text>
          ))}
        </View>
      ) : null}
    </Pressable>
  );
}

export function ExtraItem({ s }: { s: DisplaySession }) {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.extra}>
      <Pressable onPress={() => setOpen((o) => !o)} role="button" aria-expanded={open} style={styles.extraTop}>
        <View style={styles.extraHead}>
          <Text style={styles.extraTitle}>{t(s.title)}</Text>
          <Text style={styles.toggle}>{open ? '▲' : '▼'}</Text>
        </View>
        <Text style={styles.meta}>{`${s.startTime ? `${t('{0} Uhr', s.startTime)} · ` : ''}${t(SESSION_KIND_LABEL[s.kind] ?? s.kind)} · ${t('{0} Min. · Intensität {1}', s.durationMin, s.intensity)}`}</Text>
        {!open ? <Text style={styles.more}>{s.exercises.length === 1 ? t('1 Übung anzeigen') : t('{0} Übungen anzeigen', s.exercises.length)}</Text> : null}
      </Pressable>
      {open ? (
        <View style={styles.details}>
          {s.equipment.length > 0 ? <Text style={styles.meta}>{t('Ausrüstung: {0}', s.equipment.map((x) => t(x)).join(', '))}</Text> : null}
          {s.exercises.map((e, i) => (
            <ExerciseRow key={i} e={e} />
          ))}
          {s.note ? <Text style={styles.note}>{s.note}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

export function TrainingPlanView({
  plan,
  phases,
  regular,
  todayIso,
  fight,
  onOpenCalendar,
}: {
  plan: DisplayPlan;
  phases: TrainingPhase[];
  regular: TrainingSession[];
  todayIso: string;
  /** Kampf- und Wiegetag – werden in der Taper-Phase markiert. */
  fight?: FightDays;
  /** Wenn gesetzt: quadratischer Kalender-Button rechts neben den Phasen. */
  onOpenCalendar?: () => void;
}) {
  const styles = useStyles();
  const phaseColor = usePhaseColor();
  const [index, setIndex] = useState(() => currentPhaseIndex(phases, todayIso));
  const phase = phases[index];
  const phasePlan = plan.phases.find((p) => p.phase === phase?.key);
  if (!phase || !phasePlan) return null;
  const color = phaseColor(phase.key);

  return (
    <View style={styles.wrap}>
      <View style={styles.chipBar}>
        <View style={styles.chips}>
          {phases.map((p, i) => (
            <Chip key={p.key} label={p.name} active={i === index} onPress={() => setIndex(i)} accent={phaseColor(p.key)} compact={!!onOpenCalendar} />
          ))}
        </View>
        {onOpenCalendar ? <CalendarButton onPress={onOpenCalendar} /> : null}
      </View>

      <View style={[styles.card, styles.phaseCard, { borderColor: color }]}>
        <Text style={[styles.phaseTitle, { color }]}>{t(phase.name)}</Text>
        <Text style={styles.meta}>
          {showDate(phase.startIso)} – {showDate(phase.endIso)} · {phaseDurationLabel(phase)}
          {index === currentPhaseIndex(phases, todayIso) && todayIso >= phase.startIso ? ` · ${t('aktuell')}` : ''}
        </Text>
        <Text style={styles.focus}>{t(phasePlan.focus)}</Text>
        <Text style={styles.body}>{t(phasePlan.explanation)}</Text>
      </View>

      <View style={[styles.card, styles.phaseCard, { borderColor: color }]}>
        <Text style={styles.cardTitle}>{t('So sieht eine Woche aus')}</Text>
        {WEEKDAYS.map((d) => {
          const reg = regular.filter((s) => s.day === d.value);
          const extra = phasePlan.sessions.filter((s) => s.day === d.value);
          const markers =
            phase.key === 'taper' && fight
              ? [
                  fight.weighInDay === d.value && fight.weighInIso !== fight.fightIso ? t('Wiegen ({0})', showDayMonth(fight.weighInIso)) : null,
                  fight.fightDay === d.value ? t('Kampftag ({0})', showDayMonth(fight.fightIso)) : null,
                ].filter((m): m is string => m !== null)
              : [];
          return (
            <View key={d.value} style={styles.day}>
              <Text style={styles.dayLabel}>{t(d.label)}</Text>
              <View style={styles.dayBody}>
                {markers.map((m) => (
                  <Text key={m} style={styles.marker}>
                    {m}
                  </Text>
                ))}
                {reg.length === 0 && extra.length === 0 && markers.length === 0 ? <Text style={styles.rest}>{t('Ruhetag')}</Text> : null}
                {reg.map((s) => (
                  <RegularItem key={s.id} s={s} />
                ))}
                {extra.map((s, i) => (
                  <ExtraItem key={`${phase.key}-${d.value}-${i}`} s={s} />
                ))}
              </View>
            </View>
          );
        })}
        <Text style={styles.legend}>{t('Grüner Streifen links = Zusatzeinheit aus diesem Plan. Antippen für Details.')}</Text>
      </View>
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  wrap: { gap: 12 },
  chipBar: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  chips: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  phaseCard: { borderWidth: 1.5, borderRadius: radius, padding: 16 },
  card: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 20, paddingBottom: 4, gap: 8 },
  phaseTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  focus: { fontSize: 15, fontWeight: '600', color: colors.text },
  body: { fontSize: 15, color: colors.textMuted, lineHeight: 21 },
  meta: { fontSize: 14, color: colors.textMuted },
  marker: { fontSize: 14, fontWeight: '700', color: colors.primary },
  day: { flexDirection: 'row', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.line },
  dayLabel: { width: 36, fontSize: 15, fontWeight: '700', color: colors.text, paddingTop: 2 },
  dayBody: { flex: 1, gap: 6 },
  rest: { fontSize: 14, color: colors.textFaint, fontStyle: 'italic', paddingTop: 2 },
  regular: { backgroundColor: colors.cardInset, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10 },
  regularText: { fontSize: 14, color: colors.textMuted },
  extra: {
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    borderRadius: 8,
    padding: 10,
    gap: 3,
  },
  extraTop: { gap: 3 },
  extraHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  extraTitle: { fontSize: 15, fontWeight: '700', color: colors.text, flexShrink: 1 },
  toggle: { fontSize: 12, color: colors.textFaint },
  more: { fontSize: 14, color: colors.primary, fontWeight: '600', marginTop: 2 },
  details: { gap: 10, marginTop: 6 },
  exercise: { gap: 2, paddingVertical: 2 },
  exHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  exName: { fontSize: 15, color: colors.text, fontWeight: '600', flexShrink: 1 },
  exToggle: { fontSize: 12, color: colors.primary, fontWeight: '600' },
  exDose: { fontSize: 14, color: colors.text, marginLeft: 12, lineHeight: 19 },
  exMethod: { fontSize: 12, color: colors.textFaint, marginLeft: 12 },
  exDetails: { marginLeft: 12, marginTop: 4, gap: 3, backgroundColor: colors.cardInset, borderRadius: 6, padding: 8 },
  exText: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  note: { fontSize: 14, color: colors.textMuted, fontStyle: 'italic' },
  legend: { fontSize: 12, color: colors.textFaint, marginTop: 4 },
}));
