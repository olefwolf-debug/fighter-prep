// „Ernährungsplan anpassen“: Rückmeldung auswählen, optional kurzer Text → neuer Ernährungsplan mit denselben Zielen.
// Ändert nur den Ernährungsplan; der Trainingsplan bleibt. Bei einem Fehler bleibt der bisherige Plan erhalten.
// Kalorienziele ändert hier niemand – die passt nur der Code an (Entscheidung Ole, 21.12.2026).

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, MultiChips, Section, TextField } from '@/components/form';
import { INPUT_LIMITS } from '@/config/input-limits';
import { requestNutritionPlan } from '@/lib/api';
import { localIsoDate } from '@/lib/calendar';
import { sanitizeFreeText } from '@/lib/free-text';
import { NUTRITION_FEEDBACK, nutritionFeedbackIsEmpty } from '@/lib/nutrition/feedback';
import { generationsLeft } from '@/lib/plan-store';
import { loadNutritionPlan, loadProfile, loadTrainingPlan, loadWeightProgress, loadUsage, saveNutritionPlan, type StoredNutritionPlan, type StoredTrainingPlan } from '@/lib/storage';
import type { WeightProgress } from '@/lib/weight/progress';
import { radius, themed, useColors } from '@/theme';
import type { FighterProfile } from '@/types/profile';
import { t } from '@/i18n';

export default function AdjustNutritionScreen() {
  const styles = useStyles();
  const colors = useColors();
  const [profile, setProfile] = useState<FighterProfile | null | undefined>(undefined);
  const [stored, setStored] = useState<StoredNutritionPlan | null>(null);
  const [training, setTraining] = useState<StoredTrainingPlan | null>(null);
  const [progress, setProgress] = useState<WeightProgress | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      Promise.all([loadProfile(), loadNutritionPlan(), loadTrainingPlan(), loadUsage(localIsoDate(new Date()))]).then(async ([p, n, t, u]) => {
        setProgress(await loadWeightProgress(p, localIsoDate(new Date())));
        setProfile(p);
        setStored(n);
        setTraining(t);
        setLeft(generationsLeft(u));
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
  if (!profile || !stored) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{t('Es gibt noch keinen Ernährungsplan zum Anpassen.')}</Text>
        <Button title={t('Zum Ernährungsplan')} onPress={() => router.dismissTo('/ernaehrungsplan')} />
      </View>
    );
  }

  const options = NUTRITION_FEEDBACK.filter((f) => chosen.includes(f.label)).map((f) => f.key);
  const feedback = { options, text: sanitizeFreeText(text, INPUT_LIMITS.note) };
  const empty = nutritionFeedbackIsEmpty(feedback);
  const limitReached = left !== null && left <= 0;

  const submit = async () => {
    if (empty || loading || limitReached) return;
    setLoading(true);
    setError(null);
    try {
      const result = await requestNutritionPlan(profile, { trainingPlan: training?.plan ?? null, progress, feedback, previous: stored.plan });
      await saveNutritionPlan({ ...result, profile, createdAt: new Date().toISOString(), version: stored.version + 1 });
      router.dismissTo('/ernaehrungsplan');
    } catch (e) {
      setError(t('{0} Dein bisheriger Ernährungsplan bleibt unverändert.', e instanceof Error ? e.message : t('Unbekannter Fehler.')));
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <Section title={t('Was soll sich ändern?')} hint={t('Nur der Ernährungsplan wird neu erstellt. Deine Tagesziele bleiben gleich.')}>
        <MultiChips label={t('Ernährung')} options={NUTRITION_FEEDBACK.map((f) => f.label)} values={chosen} onChange={setChosen} />
        <TextField
          label={t('Was passt nicht?')}
          optional
          value={text}
          onChangeText={setText}
          maxLength={INPUT_LIMITS.note}
          counter
          multiline
          placeholder={t('z. B. mittags nur kalte Gerichte, kein Fisch zum Frühstück')}
          hint={t('Sicherheitsgrenzen und Kalorienziele können hierüber nicht verändert werden.')}
        />
      </Section>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>{t('Allergien, Lebensmittel, die du nicht magst, Ernährungsform oder Anzahl der Mahlzeiten änderst du dauerhaft unter „Meine Daten bearbeiten“. Danach erstellst du auf der Seite „Ernährungsplan“ nur den Ernährungsplan neu.')}</Text>
        <Text style={styles.infoText}>{t('Dein Gewicht verändert sich nicht wie geplant? Die Kalorienziele passt die App selbst an, nicht die KI. Trage dafür dein Gewicht im Gewichts-Tagebuch ein.')}</Text>
      </View>

      {left !== null ? (
        <Text style={styles.small}>
          {limitReached ? t('Für heute sind keine neuen Pläne mehr möglich. Morgen geht es wieder.') : t('Heute noch {0} neue Pläne möglich.', left)}
        </Text>
      ) : null}

      {loading ? (
        <View style={styles.infoBox}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.infoTextCenter}>{t('Dein angepasster Ernährungsplan wird erstellt und nachgerechnet (2–3 Minuten).')}</Text>
        </View>
      ) : null}

      <Button title={loading ? t('Wird erstellt …') : t('Neuen Ernährungsplan erstellen')} onPress={submit} disabled={empty || loading || limitReached} />
      <Button title={t('Meine Daten bearbeiten')} variant="secondary" onPress={() => router.push({ pathname: '/eingabe', params: { bearbeiten: '1' } })} disabled={loading} />
      <Button title={t('Abbrechen')} variant="secondary" onPress={() => router.back()} disabled={loading} />
    </ScrollView>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  container: { padding: 20, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  muted: { fontSize: 14, color: colors.textMuted, lineHeight: 20, textAlign: 'center' },
  small: { fontSize: 14, color: colors.textFaint, textAlign: 'center' },
  infoBox: { backgroundColor: colors.cardInset, borderRadius: radius, padding: 16, gap: 10 },
  infoText: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  infoTextCenter: { fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
  errorBox: { backgroundColor: colors.errorBg, borderColor: colors.error, borderWidth: 1, borderRadius: radius, padding: 14 },
  errorText: { color: colors.error, fontSize: 14, lineHeight: 20 },
}));
