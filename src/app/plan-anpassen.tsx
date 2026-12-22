// „Plan anpassen“: Rückmeldung auswählen, optional kurzer Text → neuer Plan mit denselben Grenzen.
// Der neue Plan wird erst als Vorschlag gespeichert; der alte bleibt, bis der Nutzer übernimmt.

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, MultiChips, Section, TextField } from '@/components/form';
import { INPUT_LIMITS } from '@/config/input-limits';
import { requestTrainingPlan } from '@/lib/api';
import { localIsoDate } from '@/lib/calendar';
import { sanitizeFreeText } from '@/lib/free-text';
import { generationsLeft, isOutdated } from '@/lib/plan-store';
import { loadProfile, loadTrainingPlan, loadUsage, saveCandidatePlan, type StoredTrainingPlan } from '@/lib/storage';
import { TRAINING_FEEDBACK, feedbackIsEmpty, type TrainingFeedbackKey } from '@/lib/training/feedback';
import { radius, themed, useColors } from '@/theme';
import type { FighterProfile } from '@/types/profile';
import { t } from '@/i18n';

export default function AdjustPlanScreen() {
  const styles = useStyles();
  const colors = useColors();
  const [profile, setProfile] = useState<FighterProfile | null | undefined>(undefined);
  const [stored, setStored] = useState<StoredTrainingPlan | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      Promise.all([loadProfile(), loadTrainingPlan(), loadUsage(localIsoDate(new Date()))]).then(([p, t, u]) => {
        setProfile(p);
        setStored(t);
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
        <Text style={styles.muted}>{t('Es gibt noch keinen Plan zum Anpassen.')}</Text>
        <Button title={t('Zum Trainingsplan')} onPress={() => router.replace('/trainingsplan')} />
      </View>
    );
  }

  const trainingLabels = TRAINING_FEEDBACK.map((f) => f.label);
  const options = TRAINING_FEEDBACK.filter((f) => chosen.includes(f.label)).map((f) => f.key as TrainingFeedbackKey);
  const feedback = { options, text: sanitizeFreeText(text, INPUT_LIMITS.note) };
  const empty = feedbackIsEmpty(feedback);
  const limitReached = left !== null && left <= 0;
  const outdated = isOutdated(stored, profile);

  const submit = async () => {
    if (empty || loading || limitReached) return;
    setLoading(true);
    setError(null);
    try {
      const result = await requestTrainingPlan(profile, { feedback, previous: stored.plan });
      await saveCandidatePlan({
        ...result,
        profile,
        createdAt: new Date().toISOString(),
        version: (stored.version ?? 1) + 1,
      });
      router.replace('/trainingsplan');
    } catch (e) {
      setError(t('{0} Dein bisheriger Plan bleibt unverändert.', e instanceof Error ? e.message : t('Unbekannter Fehler.')));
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
      {outdated ? (
        <View style={styles.warnBox}>
          <Text style={styles.warnText}>{t('Deine Daten haben sich geändert – erstelle deinen Plan lieber ganz neu (auf der Trainingsplan-Seite).')}</Text>
        </View>
      ) : null}

      <Section title={t('Was soll sich ändern?')} hint={t('Die Sicherheitsgrenzen bleiben gleich – auch mehr Umfang gibt es nur bis zu diesen Grenzen.')}>
        <MultiChips label={t('Training')} options={trainingLabels} values={chosen} onChange={setChosen} />
        <Text style={styles.muted}>{t('Die Ernährung passt du auf der Seite „Ernährungsplan“ an.')}</Text>
        <TextField
          label={t('Noch etwas?')}
          optional
          value={text}
          onChangeText={setText}
          maxLength={INPUT_LIMITS.note}
          counter
          multiline
          placeholder={t('z. B. lieber mehr Kurzhantel-Übungen')}
          hint={t('Sicherheitsgrenzen der App können hierüber nicht verändert werden.')}
        />
      </Section>

      {left !== null ? (
        <Text style={styles.small}>
          {limitReached ? t('Für heute sind keine neuen Pläne mehr möglich. Morgen geht es wieder.') : left === 1 ? t('Heute noch 1 neuer Plan möglich.') : t('Heute noch {0} neue Pläne möglich.', left)}
        </Text>
      ) : null}

      {loading ? (
        <View style={styles.infoBox}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.infoText}>{t('Dein angepasster Plan wird erstellt und geprüft (1–2 Minuten).')}</Text>
        </View>
      ) : null}

      <Button title={loading ? t('Wird erstellt …') : t('Neuen Plan erstellen')} onPress={submit} disabled={empty || loading || limitReached} />
      <Button title={t('Abbrechen')} variant="secondary" onPress={() => router.back()} disabled={loading} />
    </ScrollView>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  container: { padding: 20, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  muted: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  small: { fontSize: 14, color: colors.textFaint, textAlign: 'center' },
  infoBox: { backgroundColor: colors.cardInset, borderRadius: radius, padding: 16, gap: 10, alignItems: 'center' },
  infoText: { fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
  errorBox: { backgroundColor: colors.errorBg, borderColor: colors.error, borderWidth: 1, borderRadius: radius, padding: 14 },
  errorText: { color: colors.error, fontSize: 14, lineHeight: 20 },
  warnBox: { backgroundColor: colors.warnBg, borderColor: colors.warnBorder, borderWidth: 1, borderRadius: radius, padding: 14 },
  warnText: { fontSize: 14, color: colors.warnText, lineHeight: 20 },
}));
