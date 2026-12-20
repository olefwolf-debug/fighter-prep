// Zeigt den Trainingsplan: Phase auswählen, dann die Wochenvorlage Tag für Tag.

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CalendarButton } from '@/components/calendar/calendar-icon';
import { Chip } from '@/components/form';
import { phaseColor } from '@/config/phase-colors';
import { formatGermanDate } from '@/lib/profile-validation';
import { phaseDurationLabel, type FightDays, type TrainingPhase } from '@/lib/training/phases';
import type { PlanSession, TrainingPlan } from '@/lib/training/plan-schema';
import { SESSION_KIND_LABEL } from '@/lib/training/session-kinds';
import { colors, radius } from '@/theme';
import { WEEKDAYS, type TrainingSession } from '@/types/profile';

function currentPhaseIndex(phases: TrainingPhase[], todayIso: string): number {
  const i = phases.findIndex((p) => todayIso >= p.startIso && todayIso <= p.endIso);
  return i >= 0 ? i : 0;
}

function RegularItem({ s }: { s: TrainingSession }) {
  return (
    <View style={styles.regular}>
      <Text style={styles.regularText}>
        Dein Training · {s.startTime} Uhr · {s.durationMin} Min. · Intensität {s.intensity}
        {s.type ? ` · ${s.type}` : ''}
      </Text>
    </View>
  );
}

export function ExtraItem({ s }: { s: PlanSession }) {
  const [open, setOpen] = useState(false);
  return (
    <Pressable onPress={() => setOpen((o) => !o)} role="button" aria-expanded={open} style={styles.extra}>
      <View style={styles.extraHead}>
        <Text style={styles.extraTitle}>{s.title}</Text>
        <Text style={styles.toggle}>{open ? '▲' : '▼'}</Text>
      </View>
      <Text style={styles.meta}>
        {SESSION_KIND_LABEL[s.kind]} · {s.durationMin} Min. · Intensität {s.intensity}
      </Text>
      {open ? (
        <View style={styles.details}>
          {s.equipment.length > 0 ? <Text style={styles.meta}>Ausrüstung: {s.equipment.join(', ')}</Text> : null}
          {s.exercises.map((e, i) => (
            <View key={i} style={styles.exercise}>
              <Text style={styles.exName}>• {e.name}</Text>
              <Text style={styles.exDose}>{e.dose}</Text>
            </View>
          ))}
          {s.note ? <Text style={styles.note}>{s.note}</Text> : null}
        </View>
      ) : (
        <Text style={styles.more}>Übungen anzeigen</Text>
      )}
    </Pressable>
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
  plan: TrainingPlan;
  phases: TrainingPhase[];
  regular: TrainingSession[];
  todayIso: string;
  /** Kampf- und Wiegetag – werden in der Taper-Phase markiert. */
  fight?: FightDays;
  /** Wenn gesetzt: quadratischer Kalender-Button rechts neben den Phasen. */
  onOpenCalendar?: () => void;
}) {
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
        <Text style={[styles.phaseTitle, { color }]}>{phase.name}</Text>
        <Text style={styles.meta}>
          {formatGermanDate(phase.startIso)} – {formatGermanDate(phase.endIso)} · {phaseDurationLabel(phase)}
          {index === currentPhaseIndex(phases, todayIso) && todayIso >= phase.startIso ? ' · aktuell' : ''}
        </Text>
        <Text style={styles.focus}>{phasePlan.focus}</Text>
        <Text style={styles.body}>{phasePlan.explanation}</Text>
      </View>

      <View style={[styles.card, styles.phaseCard, { borderColor: color }]}>
        <Text style={styles.cardTitle}>So sieht eine Woche aus</Text>
        {WEEKDAYS.map((d) => {
          const reg = regular.filter((s) => s.day === d.value);
          const extra = phasePlan.sessions.filter((s) => s.day === d.value);
          const markers =
            phase.key === 'taper' && fight
              ? [
                  fight.weighInDay === d.value && fight.weighInIso !== fight.fightIso ? `Wiegen (${formatGermanDate(fight.weighInIso).slice(0, 6)})` : null,
                  fight.fightDay === d.value ? `Kampftag (${formatGermanDate(fight.fightIso).slice(0, 6)})` : null,
                ].filter((m): m is string => m !== null)
              : [];
          return (
            <View key={d.value} style={styles.day}>
              <Text style={styles.dayLabel}>{d.label}</Text>
              <View style={styles.dayBody}>
                {markers.map((m) => (
                  <Text key={m} style={styles.marker}>
                    {m}
                  </Text>
                ))}
                {reg.length === 0 && extra.length === 0 && markers.length === 0 ? <Text style={styles.rest}>Ruhetag</Text> : null}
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
        <Text style={styles.legend}>Roter Streifen links = Zusatzeinheit aus diesem Plan. Antippen für Details.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  chipBar: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  chips: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  phaseCard: { borderWidth: 1.5 },
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 16, gap: 8 },
  phaseTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  cardTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  focus: { fontSize: 15, fontWeight: '600', color: colors.text },
  body: { fontSize: 15, color: colors.textMuted, lineHeight: 21 },
  meta: { fontSize: 13, color: colors.textMuted },
  marker: { fontSize: 14, fontWeight: '700', color: colors.primary },
  day: { flexDirection: 'row', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#f3f4f6' },
  dayLabel: { width: 28, fontSize: 15, fontWeight: '700', color: colors.text, paddingTop: 2 },
  dayBody: { flex: 1, gap: 6 },
  rest: { fontSize: 14, color: colors.textFaint, fontStyle: 'italic', paddingTop: 2 },
  regular: { backgroundColor: '#f3f4f6', borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10 },
  regularText: { fontSize: 13, color: colors.textMuted },
  extra: {
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    borderRadius: 8,
    padding: 10,
    gap: 3,
  },
  extraHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  extraTitle: { fontSize: 15, fontWeight: '700', color: colors.text, flexShrink: 1 },
  toggle: { fontSize: 12, color: colors.textFaint },
  more: { fontSize: 13, color: colors.primary, fontWeight: '600', marginTop: 2 },
  details: { gap: 6, marginTop: 4 },
  exercise: { gap: 1 },
  exName: { fontSize: 14, color: colors.text, fontWeight: '600' },
  exDose: { fontSize: 13, color: colors.textMuted, marginLeft: 12 },
  note: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic' },
  legend: { fontSize: 12, color: colors.textFaint, marginTop: 4 },
});
