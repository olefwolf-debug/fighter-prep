import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Disclaimer } from '@/components/disclaimer';
import { Button, Section } from '@/components/form';
import { PlanBasisView } from '@/components/plan-basis-view';
import { FoodToday, TrainingToday } from '@/components/today-sections';
import { WeightHero } from '@/components/weight-hero';
import { localIsoDate } from '@/lib/calendar';
import { fightWeek } from '@/lib/nutrition/fight-week';
import { calcPlanBasis } from '@/lib/calc/plan-basis';
import { shownNutrition } from '@/lib/nutrition/shown-plan';
import {
  loadNutritionPlan,
  loadProfile,
  loadTrainingPlan,
  loadWeightDiary,
  loadWeightProgress,
  type StoredNutritionPlan,
  type StoredTrainingPlan,
} from '@/lib/storage';
import { todayTraining } from '@/lib/today';
import type { WeightDiary } from '@/lib/weight/diary';
import { daysBetween, progressBasis, type WeightProgress } from '@/lib/weight/progress';
import { themed } from '@/theme';
import { isKnownSport, type FighterProfile, type Weekday } from '@/types/profile';
import { t } from '@/i18n';

const todayWeekday = (): Weekday => (['so', 'mo', 'di', 'mi', 'do', 'fr', 'sa'] as const)[new Date().getDay()];

export default function SummaryScreen() {
  const styles = useStyles();
  const [profile, setProfile] = useState<FighterProfile | null | undefined>(undefined);
  const [progress, setProgress] = useState<WeightProgress | null>(null);
  const [diary, setDiary] = useState<WeightDiary | null>(null);
  const [training, setTraining] = useState<StoredTrainingPlan | null>(null);
  const [nutrition, setNutrition] = useState<StoredNutritionPlan | null>(null);

  // Bei jedem Öffnen der Seite neu laden (z. B. nach "Daten bearbeiten").
  useFocusEffect(
    useCallback(() => {
      loadProfile().then(async (p) => {
        setProgress(await loadWeightProgress(p, localIsoDate(new Date())));
        // Das Tagebuch gibt es erst ab 18.
        setDiary(p && p.age >= 18 ? await loadWeightDiary() : null);
        setTraining(await loadTrainingPlan());
        setNutrition(await loadNutritionPlan());
        setProfile(p);
      });
    }, []),
  );

  if (profile === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (profile === null) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>{t('Noch keine Daten gespeichert.')}</Text>
        <Button title={t('Daten eingeben')} onPress={() => router.replace('/eingabe')} />
      </View>
    );
  }

  if (!isKnownSport(profile.sport)) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>{t('Die Kampfsportart „{0}“ gibt es in der App nicht mehr. Bitte wähle eine Sportart aus der Liste – dann wird dein Plan passend erstellt.', profile.sport)}</Text>
        <Button title={t('Sportart wählen')} onPress={() => router.push({ pathname: '/eingabe', params: { bearbeiten: '1' } })} />
      </View>
    );
  }

  // Mit Gewichts-Tagebuch dieselben Ziele wie im Ernährungsplan.
  const todayIso = localIsoDate(new Date());
  // In der Kampfwoche zählt das Gewicht zu ihrem Beginn (wie im Ernährungsplan).
  const fight = fightWeek(profile, todayIso, null, progress);
  const basis =
    fight.kind === 'ok' || fight.kind === 'nicht-erreichbar' ? fight.basis : progress ? progressBasis(profile, progress, todayIso) : calcPlanBasis(profile);

  const last = diary?.entries.at(-1) ?? null;
  const weekday = todayWeekday();
  const food = shownNutrition(profile, todayIso, nutrition, training, progress);
  // Tage mit wenig Kohlenhydraten in der Kampfwoche: nur locker trainieren.
  const fightDay = fight.kind === 'ok' ? fight.week.days.find((d) => d.day === weekday)?.fight : undefined;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <WeightHero
        nowKg={last?.kg ?? profile.currentWeightKg}
        dateIso={last?.date ?? null}
        startKg={diary?.start?.kg ?? profile.currentWeightKg}
        targetKg={profile.targetWeightKg}
        daysToFight={profile.fightDate ? daysBetween(todayIso, profile.fightDate) : null}
      />
      {profile.age >= 18 ? <Button title={t('Gewicht eintragen')} onPress={() => router.push('/gewicht')} /> : null}

      <TrainingToday
        training={todayTraining(profile, training, todayIso)}
        hasPlan={training !== null}
        easyOnly={fightDay !== undefined && fightDay.carbs !== 'normal'}
      />
      {profile.nutrition.wanted ? <FoodToday food={food} fight={fight.kind} day={weekday} /> : null}
      {profile.age >= 18 && profile.weightCutWanted ? (
        <Section title={t('Weightcut')}>
          <Text style={styles.text}>{t('Die Anleitung erklärt, wie ein Weightcut abläuft und wann du aufhören musst.')}</Text>
          <Button title={t('Weightcut-Anleitung')} variant="secondary" onPress={() => router.push('/weightcut')} />
        </Section>
      ) : null}

      <Text style={styles.heading}>{t('Deine Eckdaten')}</Text>
      {fight.kind === 'ok' && fight.week.fightWeek?.cut && profile.nutrition.wanted ? (
        <Text style={styles.next}>{t('Kampfwoche: Was du an welchem Tag isst und trinkst, steht im Ernährungsplan. Die Tageswerte hier gelten nur für normale Tage.')}</Text>
      ) : null}
      {fight.kind === 'wiegen' ? (
        <Text style={styles.next}>
          {profile.nutrition.wanted ? t('Ab dem Wiegetag rechnet die App hier nicht mehr. Was du bis zum Kampf isst und trinkst, steht im Ernährungsplan.') : t('Ab dem Wiegetag rechnet die App hier nicht mehr. Iss und trink normal und so, wie du es kennst.')}
        </Text>
      ) : (
        <PlanBasisView basis={basis} />
      )}

      <Disclaimer />
    </ScrollView>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  empty: { fontSize: 16, color: colors.textMuted },
  heading: { fontSize: 20, fontWeight: '700', color: colors.text, marginTop: 4 },
  container: {
    padding: 20,
    gap: 16,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: 48,
  },
  text: { fontSize: 15, lineHeight: 21, color: colors.textMuted },
  next: { fontSize: 14, color: colors.textFaint, textAlign: 'center', fontStyle: 'italic' },
}));
