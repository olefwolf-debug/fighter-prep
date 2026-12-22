// „Kampfdatum hat sich geändert“: neues Datum (oder keins) eintragen, zweimal bestätigen,
// dann neuen Plan erstellen. Der alte Plan wird erst gelöscht, wenn der neue sicher gespeichert ist.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { Button, Checkbox, ChoiceChips, Section, TextField } from '@/components/form';
import { WeighInDayField } from '@/components/weigh-in-day';
import { DateField } from '@/components/picker-field';
import { requestTrainingPlan } from '@/lib/api';
import { calcPlanBasis } from '@/lib/calc/plan-basis';
import { replacePlan } from '@/lib/plan-store';
import { applyDraftPatch, formatGermanDate, profileToDraft, validateDraft, type ValidationErrors } from '@/lib/profile-validation';
import {
  deleteCandidatePlan,
  loadProfile,
  loadTrainingPlan,
  saveDraft,
  saveProfile,
  saveTrainingPlan,
  SHOPPING_CHECKS_KEY,
  type StoredTrainingPlan,
} from '@/lib/storage';
import { radius, themed, useColors } from '@/theme';
import type { FighterProfile, ProfileDraft } from '@/types/profile';

const WEIGH_IN_PRESETS = [
  { value: '2', label: 'Am Kampftag (ca. 2 Std.)' },
  { value: '24', label: 'Am Vortag (ca. 24 Std.)' },
  { value: '30', label: 'Vortag morgens (ca. 30 Std.)' },
];

type Step = 'form' | 'confirm1' | 'confirm2' | 'working';

export default function FightChangedScreen() {
  const styles = useStyles();
  const colors = useColors();
  const [profile, setProfile] = useState<FighterProfile | null | undefined>(undefined);
  const [stored, setStored] = useState<StoredTrainingPlan | null>(null);
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [next, setNext] = useState<FighterProfile | null>(null);
  const [step, setStep] = useState<Step>('form');
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      Promise.all([loadProfile(), loadTrainingPlan()]).then(([p, t]) => {
        setProfile(p);
        setStored(t);
        if (p) setDraft(profileToDraft(p));
      });
    }, []),
  );

  if (profile === undefined || (profile && !draft)) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }
  if (profile === null || !draft) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Noch keine Daten gespeichert.</Text>
        <Button title="Daten eingeben" onPress={() => router.replace('/eingabe')} />
      </View>
    );
  }

  const set = (patch: Partial<ProfileDraft>) => setDraft((d) => (d ? applyDraftPatch(d, patch) : d));

  const onContinue = async () => {
    const result = validateDraft(draft);
    setErrors(result.errors);
    if (!result.profile) return;
    setNext(result.profile);
    setError(null);
    if (stored) {
      setStep('confirm1');
    } else {
      // Noch kein Plan: nichts zu löschen – nur speichern.
      await saveProfile(result.profile);
      await saveDraft(profileToDraft(result.profile));
      router.dismissTo('/uebersicht');
    }
  };

  const run = async () => {
    if (!next) return;
    setStep('working');
    try {
      await replacePlan(next, stored?.version ?? 1, (p) => requestTrainingPlan(p), {
        saveTrainingPlan,
        saveProfile: async (p) => {
          await saveProfile(p);
          await saveDraft(profileToDraft(p));
        },
        deleteLeftovers: async () => {
          await deleteCandidatePlan();
          await AsyncStorage.removeItem(SHOPPING_CHECKS_KEY).catch(() => undefined);
        },
      });
      router.replace('/trainingsplan');
    } catch (e) {
      setError(
        `${e instanceof Error ? e.message : 'Unbekannter Fehler.'} Dein bisheriger Plan ist unverändert erhalten geblieben.`,
      );
      setStep('form');
    }
  };

  const nextLabel = next?.fightDate ? `den ${formatGermanDate(next.fightDate)}` : 'die Zeit ohne Kampfdatum';
  // Machbarkeit live anzeigen (gleiche Prüfung wie in der Übersicht).
  const preview = validateDraft(draft).profile;
  const basis = preview ? calcPlanBasis(preview) : null;

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {step === 'working' ? (
        <View style={styles.infoBox}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.infoText}>
            Dein neuer Plan wird erstellt und geprüft (1–2 Minuten). Erst wenn er fertig gespeichert ist, wird der alte gelöscht.
          </Text>
        </View>
      ) : null}

      <Section
        title="Neuer Kampftermin"
        hint={
          profile.fightDate
            ? `Bisher: Kampf am ${formatGermanDate(profile.fightDate)}.`
            : 'Bisher hattest du kein Kampfdatum.'
        }
      >
        <Checkbox
          label="Ich habe noch kein Kampfdatum"
          value={draft.noFightDate === true}
          onChange={(noFightDate) => set({ noFightDate })}
        />
        {!draft.noFightDate ? (
          <>
            <DateField label="Neues Kampfdatum" value={draft.fightDate} onChange={(fightDate) => set({ fightDate })} error={errors.fightDate} />
            <ChoiceChips
              label="Wann ist das Wiegen?"
              options={WEIGH_IN_PRESETS}
              value={draft.weighInHours}
              onChange={(weighInHours) => set({ weighInHours, weighInDay: weighInHours === '30' ? '1' : '' })}
            />
            <TextField
              label="Stunden zwischen Wiegen und Kampf"
              value={draft.weighInHours}
              onChangeText={(weighInHours) => set({ weighInHours })}
              suffix="Std."
              inputMode="decimal"
              error={errors.weighInHours}
              width={200}
            />
            <WeighInDayField hours={draft.weighInHours} value={draft.weighInDay ?? ''} onChange={(weighInDay) => set({ weighInDay })} error={errors.weighInDay} />
          </>
        ) : null}
        <TextField
          label={draft.noFightDate ? 'Zielgewicht' : 'Zielgewicht beim Wiegen (Gewichtsklasse)'}
          optional={draft.noFightDate === true}
          value={draft.targetWeight}
          onChangeText={(targetWeight) => set({ targetWeight })}
          suffix="kg"
          inputMode="decimal"
          error={errors.targetWeight}
          width={200}
        />
        {Object.keys(errors).some((k) => !['fightDate', 'weighInHours', 'weighInDay', 'targetWeight'].includes(k)) ? (
          <Text style={styles.errorText}>
            Einige deiner übrigen Angaben sind unvollständig. Bitte ergänze sie zuerst unter „Meine Daten bearbeiten“.
          </Text>
        ) : null}
      </Section>

      {basis && basis.messages.some((m) => m.level !== 'info') ? (
        <View style={styles.warnBox}>
          {basis.messages
            .filter((m) => m.level !== 'info')
            .map((m, i) => (
              <Text key={i} style={styles.warnText}>
                • {m.text}
              </Text>
            ))}
        </View>
      ) : null}

      <Button title="Weiter" onPress={onContinue} disabled={step === 'working'} />
      <Button title="Abbrechen" variant="secondary" onPress={() => router.back()} disabled={step === 'working'} />

      <ConfirmDialog
        visible={step === 'confirm1'}
        title="Plan wirklich ersetzen?"
        message={`Dein aktueller Plan wird gelöscht und ein neuer Plan für ${nextLabel} erstellt. Fortfahren?`}
        confirmLabel="Fortfahren"
        onConfirm={() => setStep('confirm2')}
        onCancel={() => setStep('form')}
      />
      <ConfirmDialog
        visible={step === 'confirm2'}
        title="Letzte Bestätigung"
        message="Der alte Plan (inklusive Einkaufszettel und Haken) wird gelöscht, sobald der neue fertig ist. Das lässt sich nicht rückgängig machen."
        confirmLabel="Plan löschen und neu erstellen"
        danger
        confirmWord="LÖSCHEN"
        onConfirm={run}
        onCancel={() => setStep('form')}
      />
    </ScrollView>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  muted: { color: colors.textMuted, fontSize: 15 },
  container: { padding: 20, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  infoBox: { backgroundColor: colors.cardInset, borderRadius: radius, padding: 16, gap: 10, alignItems: 'center' },
  infoText: { fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
  errorBox: { backgroundColor: colors.errorBg, borderColor: colors.error, borderWidth: 1, borderRadius: radius, padding: 14 },
  errorText: { color: colors.error, fontSize: 14, lineHeight: 20 },
  warnBox: { backgroundColor: colors.warnBg, borderColor: colors.warnBorderStrong, borderWidth: 1, borderRadius: radius, padding: 14, gap: 6 },
  warnText: { color: colors.warnTitle, fontSize: 14, lineHeight: 20 },
}));
