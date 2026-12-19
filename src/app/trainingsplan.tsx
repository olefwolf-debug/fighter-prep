import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Disclaimer } from '@/components/disclaimer';
import { Button } from '@/components/form';
import { TrainingPlanView } from '@/components/training-plan-view';
import { VorschauBanner } from '@/components/vorschau-banner';
import { requestTrainingPlan } from '@/lib/api';
import { localIsoDate } from '@/lib/calendar';
import { fightDays } from '@/lib/training/phases';
import { loadProfile, loadTrainingPlan, saveTrainingPlan, type StoredTrainingPlan } from '@/lib/storage';
import { colors, radius } from '@/theme';
import type { FighterProfile } from '@/types/profile';

/** Nur die Angaben, die den Trainingsplan beeinflussen. */
const trainingKey = (p: FighterProfile) =>
  JSON.stringify([
    p.sport,
    p.fightDate,
    p.weighInHoursBeforeFight,
    p.age,
    p.sex,
    p.currentWeightKg,
    p.trainingSessions,
    p.equipment,
    p.injuries,
  ]);

export default function TrainingPlanScreen() {
  const [profile, setProfile] = useState<FighterProfile | null | undefined>(undefined);
  const [stored, setStored] = useState<StoredTrainingPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  useFocusEffect(
    useCallback(() => {
      Promise.all([loadProfile(), loadTrainingPlan()]).then(([p, t]) => {
        setProfile(p);
        setStored(t);
      });
    }, []),
  );

  const create = async () => {
    if (!profile || loading) return;
    setLoading(true);
    setError(null);
    try {
      const result = await requestTrainingPlan(profile);
      const next: StoredTrainingPlan = { ...result, profile, createdAt: new Date().toISOString() };
      await saveTrainingPlan(next);
      setStored(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unbekannter Fehler.');
    } finally {
      setLoading(false);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  };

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
        <Text style={styles.muted}>Noch keine Daten gespeichert.</Text>
        <Button title="Daten eingeben" onPress={() => router.replace('/eingabe')} />
      </View>
    );
  }

  const outdated = stored !== null && trainingKey(stored.profile) !== trainingKey(profile);
  const todayIso = localIsoDate(new Date());
  const fightPassed = profile.fightDate < todayIso;

  return (
    <ScrollView ref={scrollRef} contentContainerStyle={styles.container}>
      <VorschauBanner />
      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.infoBox}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.infoText}>
            Dein Plan wird erstellt und auf Sicherheit geprüft. Das kann 1–2 Minuten dauern – bitte die App offen lassen.
          </Text>
        </View>
      ) : null}

      {!stored && !loading ? (
        <View style={styles.infoBox}>
          <Text style={styles.title}>Dein Zusatztraining</Text>
          <Text style={styles.infoText}>
            Die App berechnet die Phasen deines Camps (Aufbau, Spezifik, Peak, Taper) rückwärts vom Kampftag und legt
            Grenzen für Umfang und Intensität fest. Die KI plant innerhalb dieser Grenzen Kraft-, Konditions- und
            Erholungseinheiten passend zu deinem regulären Training.
          </Text>
        </View>
      ) : null}

      {outdated && !loading ? (
        <View style={styles.warnBox}>
          <Text style={styles.warnText}>
            Deine Angaben haben sich seit der Erstellung geändert. Erstelle den Plan neu, damit er wieder passt.
          </Text>
        </View>
      ) : null}

      {fightPassed ? (
        <Text style={styles.muted}>Der Kampftag liegt in der Vergangenheit. Trage unter „Daten bearbeiten“ einen neuen ein.</Text>
      ) : (
        <Button
          title={loading ? 'Wird erstellt …' : stored ? 'Plan neu erstellen' : 'Trainingsplan erstellen'}
          variant={stored && !outdated ? 'secondary' : 'primary'}
          onPress={create}
          disabled={loading}
        />
      )}

      {stored ? (
        <>
          <TrainingPlanView plan={stored.plan} phases={stored.phases} regular={stored.profile.trainingSessions} todayIso={todayIso} fight={fightDays(stored.profile)} />

          {stored.plan.injuryNote ? (
            <View style={styles.warnBox}>
              <Text style={styles.boxTitle}>Deine Beschwerden</Text>
              <Text style={styles.warnText}>{stored.plan.injuryNote}</Text>
            </View>
          ) : null}

          {stored.plan.generalTips.length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.boxTitle}>Tipps</Text>
              {stored.plan.generalTips.map((t, i) => (
                <Text key={i} style={styles.tip}>
                  • {t}
                </Text>
              ))}
            </View>
          ) : null}

          <Text style={styles.small}>
            Erstellt am {new Date(stored.createdAt).toLocaleDateString('de-DE')} · Pläne werden von einer KI erstellt und
            vom Code auf feste Grenzen geprüft. Bei Schmerzen Training abbrechen.
          </Text>
        </>
      ) : null}

      <Disclaimer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  container: { padding: 20, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  muted: { fontSize: 15, color: colors.textMuted, textAlign: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 16, gap: 6 },
  infoBox: { backgroundColor: colors.card, borderRadius: radius, padding: 16, gap: 10 },
  infoText: { fontSize: 15, color: colors.textMuted, lineHeight: 21 },
  warnBox: { backgroundColor: '#fffbeb', borderColor: '#fcd34d', borderWidth: 1, borderRadius: radius, padding: 14, gap: 4 },
  warnText: { fontSize: 14, color: '#78350f', lineHeight: 20 },
  errorBox: { backgroundColor: colors.errorBg, borderColor: colors.error, borderWidth: 1, borderRadius: radius, padding: 14 },
  errorText: { fontSize: 14, color: colors.error, lineHeight: 20 },
  boxTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  tip: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  small: { fontSize: 12, color: colors.textFaint, textAlign: 'center' },
});
