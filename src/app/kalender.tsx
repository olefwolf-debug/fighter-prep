// Kalenderansicht der ganzen Vorbereitung – wie ein Handykalender:
// Monat → Woche → Tag. Zoomen per Umschalter, Antippen eines Tages oder mit zwei Fingern.

import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePinchGesture } from 'react-native-gesture-handler';

import { DayView } from '@/components/calendar/day-view';
import { Legend, longDayTitle, monthTitle, weekTitle } from '@/components/calendar/shared';
import { MonthView } from '@/components/calendar/month-view';
import { WeekView } from '@/components/calendar/week-view';
import { localIsoDate } from '@/lib/calendar';
import {
  calendarDay,
  clampIso,
  initialIso,
  planRange,
  stepIso,
  weekOf,
  zoomLevel,
  type CalendarLevel,
} from '@/lib/plan-calendar';
import { fightDays } from '@/lib/training/phases';
import { loadTrainingPlan, type StoredTrainingPlan } from '@/lib/storage';
import { colors, radius } from '@/theme';

const LEVEL_LABEL: Record<CalendarLevel, string> = { monat: 'Monat', woche: 'Woche', tag: 'Tag' };
const useNativeDriver = Platform.OS !== 'web';

/** Ab diesem Faktor zählt Auf-/Zuziehen mit zwei Fingern als Zoom. */
const PINCH_IN = 1.15;
const PINCH_OUT = 0.87;

/** Die Seite dreht sich beim Öffnen herein (Gegenstück zum Umdrehen auf der Trainingsplan-Seite). */
function useFlipIn() {
  const [flip] = useState(() => new Animated.Value(1));
  useEffect(() => {
    Animated.timing(flip, { toValue: 0, duration: 260, useNativeDriver }).start();
  }, [flip]);
  return {
    transform: [{ perspective: 1200 }, { rotateY: flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-90deg'] }) }],
    opacity: flip.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
  };
}

export default function KalenderScreen() {
  const [stored, setStored] = useState<StoredTrainingPlan | null | undefined>(undefined);
  const [level, setLevel] = useState<CalendarLevel>('monat');
  const [focusIso, setFocusIso] = useState<string | null>(null);
  const [zoomDir, setZoomDir] = useState<'rein' | 'raus'>('rein');
  const [zoom] = useState(() => new Animated.Value(1));
  const flipStyle = useFlipIn();
  const todayIso = localIsoDate(new Date());

  useFocusEffect(
    useCallback(() => {
      loadTrainingPlan().then(setStored);
    }, []),
  );

  const range = stored ? planRange(stored.phases) : null;
  const fight = stored ? (fightDays(stored.profile) ?? undefined) : undefined;
  const current = range ? (focusIso ?? initialIso(todayIso, range.startIso, range.endIso)) : todayIso;

  const dayInfo = useCallback(
    (iso: string) =>
      stored
        ? calendarDay(iso, stored.phases, stored.plan, stored.profile.trainingSessions, fight)
        : calendarDay(iso, [], { phases: [], injuryNote: '', generalTips: [], wuensche_umgesetzt: [], wuensche_nicht_umgesetzt: [] }, []),
    [stored, fight],
  );

  // Kurze Zoom-Bewegung bei jedem Stufenwechsel: rein = von klein auf normal, raus = von groß auf normal.
  useEffect(() => {
    zoom.setValue(0);
    Animated.timing(zoom, { toValue: 1, duration: 220, useNativeDriver }).start();
  }, [level, zoom]);

  const changeLevel = useCallback(
    (next: CalendarLevel) => {
      if (next === level) return;
      setZoomDir(['monat', 'woche', 'tag'].indexOf(next) > ['monat', 'woche', 'tag'].indexOf(level) ? 'rein' : 'raus');
      setLevel(next);
    },
    [level],
  );

  const pickDay = useCallback(
    (iso: string) => {
      setFocusIso(iso);
      changeLevel('tag');
    },
    [changeLevel],
  );

  const pinch = usePinchGesture({
    runOnJS: true,
    onDeactivate: (e) => {
      if (e.scale > PINCH_IN) changeLevel(zoomLevel(level, 'rein'));
      else if (e.scale < PINCH_OUT) changeLevel(zoomLevel(level, 'raus'));
    },
  });

  if (stored === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }
  if (!stored || !range) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Noch kein Trainingsplan vorhanden. Erstelle zuerst deinen Plan.</Text>
      </View>
    );
  }

  const [cy, cm] = current.split('-').map(Number);
  const canStep = (delta: 1 | -1) => {
    const next = stepIso(current, level, delta);
    if (level === 'monat') return delta > 0 ? next <= range.endIso : next.slice(0, 7) >= range.startIso.slice(0, 7);
    if (level === 'woche') return delta > 0 ? weekOf(next)[0] <= range.endIso : weekOf(next)[6] >= range.startIso;
    return next >= range.startIso && next <= range.endIso;
  };
  const step = (delta: 1 | -1) => {
    if (!canStep(delta)) return;
    const next = stepIso(current, level, delta);
    // Beim Monatswechsel den ersten Plan-Tag dieses Monats merken, damit „Woche“/„Tag“ dort weitermachen.
    setFocusIso(level === 'monat' ? clampIso(next, range.startIso, range.endIso) : next);
  };
  const title =
    level === 'monat' ? monthTitle(cy, cm - 1) : level === 'woche' ? weekTitle(weekOf(current)) : longDayTitle(current);

  const zoomStyle = {
    opacity: zoom,
    transform: [{ scale: zoom.interpolate({ inputRange: [0, 1], outputRange: [zoomDir === 'rein' ? 0.92 : 1.08, 1] }) }],
  };

  return (
    <GestureHandlerRootView style={styles.root}>
      <Animated.View style={[styles.root, flipStyle]}>
        <ScrollView contentContainerStyle={styles.container}>
          {/* Zoomstufe wählen */}
          <View style={styles.segment} role="tablist">
            {(['monat', 'woche', 'tag'] as CalendarLevel[]).map((l) => (
              <Pressable
                key={l}
                onPress={() => changeLevel(l)}
                role="tab"
                aria-selected={l === level}
                style={[styles.segmentItem, l === level && styles.segmentActive]}
              >
                <Text style={[styles.segmentText, l === level && styles.segmentTextActive]}>{LEVEL_LABEL[l]}</Text>
              </Pressable>
            ))}
          </View>

          {/* Blättern */}
          <View style={styles.nav}>
            <Pressable
              onPress={() => step(-1)}
              disabled={!canStep(-1)}
              role="button"
              aria-label="Zurück"
              hitSlop={8}
              style={[styles.navBtn, !canStep(-1) && styles.navDisabled]}
            >
              <Text style={styles.navArrow}>‹</Text>
            </Pressable>
            <Pressable
              onPress={() => changeLevel(zoomLevel(level, 'raus'))}
              disabled={level === 'monat'}
              role="button"
              aria-label={level === 'monat' ? title : `${title} – herauszoomen`}
              style={styles.navTitleWrap}
            >
              <Text style={styles.navTitle}>{title}</Text>
              {level !== 'monat' ? <Text style={styles.navUp}>antippen zum Herauszoomen</Text> : null}
            </Pressable>
            <Pressable
              onPress={() => step(1)}
              disabled={!canStep(1)}
              role="button"
              aria-label="Weiter"
              hitSlop={8}
              style={[styles.navBtn, !canStep(1) && styles.navDisabled]}
            >
              <Text style={styles.navArrow}>›</Text>
            </Pressable>
          </View>

          <GestureDetector gesture={pinch}>
            <Animated.View style={[styles.card, zoomStyle]}>
              {level === 'monat' ? (
                <MonthView
                  year={cy}
                  month0={cm - 1}
                  phases={stored.phases}
                  dayInfo={dayInfo}
                  todayIso={todayIso}
                  selectedIso={current}
                  onPickDay={pickDay}
                />
              ) : level === 'woche' ? (
                <WeekView days={weekOf(current).map(dayInfo)} todayIso={todayIso} onPickDay={pickDay} />
              ) : (
                <DayView day={dayInfo(current)} dayInfo={dayInfo} todayIso={todayIso} onPickDay={setFocusIso} />
              )}
            </Animated.View>
          </GestureDetector>

          <Legend phases={stored.phases} hasFight={!!fight} />
          {stored.profile.fightDate === null ? (
            <Text style={styles.small}>Ohne Kampfdatum: Nach der Entlastungswoche beginnt der Zyklus wieder von vorn.</Text>
          ) : null}
        </ScrollView>
      </Animated.View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  muted: { fontSize: 15, color: colors.textMuted, textAlign: 'center' },
  container: { padding: 20, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  segment: { flexDirection: 'row', backgroundColor: '#e5e7eb', borderRadius: 10, padding: 3 },
  segmentItem: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  segmentActive: { backgroundColor: colors.card, boxShadow: '0 1px 2px rgba(0,0,0,0.12)' },
  segmentText: { fontSize: 14, color: colors.textMuted, fontWeight: '600' },
  segmentTextActive: { color: colors.text },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navDisabled: { opacity: 0.35 },
  navArrow: { fontSize: 24, lineHeight: 26, color: colors.text, marginTop: -2 },
  navTitleWrap: { flex: 1, alignItems: 'center' },
  navTitle: { fontSize: 17, fontWeight: '700', color: colors.text, textAlign: 'center' },
  navUp: { fontSize: 11, color: colors.textFaint },
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 10 },
  small: { fontSize: 12, color: colors.textFaint, textAlign: 'center' },
});
