import { INPUT_LIMITS } from '@/config/input-limits';
import { router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Disclaimer } from '@/components/disclaimer';
import { Button, ChoiceChips, MultiChips, Section, TextField, YesNo } from '@/components/form';
import { DateField } from '@/components/picker-field';
import { SessionEditor } from '@/components/session-editor';
import { validateDraft, type ValidationErrors } from '@/lib/profile-validation';
import { loadDraft, saveDraft, saveProfile } from '@/lib/storage';
import { colors, radius } from '@/theme';
import {
  DIETS,
  EQUIPMENT,
  INTOLERANCES,
  SPORTS,
  emptyDraft,
  emptySession,
  type ProfileDraft,
  type SessionDraft,
} from '@/types/profile';

const WEIGH_IN_PRESETS = [
  { value: '2', label: 'Am Kampftag (ca. 2 Std.)' },
  { value: '24', label: 'Am Vortag (ca. 24 Std.)' },
  { value: '30', label: 'Vortag morgens (ca. 30 Std.)' },
];

export default function InputScreen() {
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  // Gespeicherte Eingaben laden.
  useEffect(() => {
    loadDraft().then((saved) => setDraft(saved ? { ...emptyDraft(), ...saved } : emptyDraft()));
  }, []);

  // Jede Änderung automatisch speichern.
  useEffect(() => {
    if (draft) saveDraft(draft);
  }, [draft]);

  if (!draft) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator />
      </View>
    );
  }

  // Immer vom aktuellsten Stand ausgehen, damit schnelle Klicks nichts überschreiben.
  const set = (patch: Partial<ProfileDraft>) => setDraft((d) => (d ? { ...d, ...patch } : d));
  const updateSessions = (fn: (sessions: SessionDraft[]) => SessionDraft[]) =>
    setDraft((d) => (d ? { ...d, sessions: fn(d.sessions) } : d));
  const errorCount = Object.keys(errors).length;

  const onSubmit = async () => {
    const result = validateDraft(draft);
    setErrors(result.errors);
    if (!result.profile) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    await saveProfile(result.profile);
    router.push('/uebersicht');
  };

  return (
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
    >
      {errorCount > 0 ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            Bitte prüfe die rot markierten Felder ({errorCount}).
          </Text>
        </View>
      ) : null}

      <Section title="Kampf">
        <ChoiceChips
          label="Kampfsportart"
          options={SPORTS.map((s) => ({ value: s, label: s }))}
          value={draft.sport}
          onChange={(sport) => set({ sport })}
          error={errors.sport}
        />
        {draft.sport === 'Andere' ? (
          <TextField
            label="Welche Kampfsportart?"
            value={draft.sportOther}
            onChangeText={(sportOther) => set({ sportOther })}
            error={errors.sportOther}
            maxLength={INPUT_LIMITS.sport}
          />
        ) : null}
        <DateField
          label="Datum des Kampfs"
          value={draft.fightDate}
          onChange={(fightDate) => set({ fightDate })}
          error={errors.fightDate}
        />
        <ChoiceChips
          label="Wann ist das Wiegen?"
          options={WEIGH_IN_PRESETS}
          value={draft.weighInHours}
          onChange={(weighInHours) => set({ weighInHours })}
        />
        <TextField
          label="Stunden zwischen Wiegen und Kampf"
          value={draft.weighInHours}
          onChangeText={(weighInHours) => set({ weighInHours })}
          placeholder="24"
          suffix="Std."
          inputMode="decimal"
          error={errors.weighInHours}
          width={200}
        />
      </Section>

      <Section title="Körperdaten">
        <View style={styles.row}>
          <TextField
            label="Aktuelles Gewicht"
            value={draft.currentWeight}
            onChangeText={(currentWeight) => set({ currentWeight })}
            placeholder="72,5"
            suffix="kg"
            inputMode="decimal"
            error={errors.currentWeight}
            hint="Morgens, nach dem Toilettengang, gut getrunken"
            width={200}
          />
          <TextField
            label="Zielgewicht beim Wiegen"
            value={draft.targetWeight}
            onChangeText={(targetWeight) => set({ targetWeight })}
            placeholder="70"
            suffix="kg"
            inputMode="decimal"
            error={errors.targetWeight}
            width={200}
          />
        </View>
        <View style={styles.row}>
          <TextField
            label="Größe"
            value={draft.height}
            onChangeText={(height) => set({ height })}
            placeholder="178"
            suffix="cm"
            inputMode="numeric"
            error={errors.height}
            width={200}
          />
          <TextField
            label="Alter"
            value={draft.age}
            onChangeText={(age) => set({ age })}
            placeholder="25"
            suffix="Jahre"
            inputMode="numeric"
            error={errors.age}
            width={200}
          />
        </View>
        <TextField
          label="Körperfett"
          optional
          value={draft.bodyFat ?? ''}
          onChangeText={(bodyFat) => set({ bodyFat })}
          placeholder="z. B. 14"
          suffix="%"
          inputMode="decimal"
          error={errors.bodyFat}
          hint="Wenn gemessen (z. B. Körperfettwaage, Caliper, DEXA). Ohne Wert schätzen wir – dann rechnen wir vorsichtiger."
        />
        <ChoiceChips
          label="Geschlecht"
          options={[
            { value: 'male', label: 'Männlich' },
            { value: 'female', label: 'Weiblich' },
          ]}
          value={draft.sex}
          onChange={(sex) => set({ sex })}
          error={errors.sex}
        />
      </Section>

      <Section
        title="Reguläres Training"
        hint="Trage deine festen Einheiten pro Woche ein (z. B. Vereinstraining). Der Plan ergänzt nur zusätzliche Einheiten."
      >
        {draft.sessions.map((session, i) => (
          <SessionEditor
            key={session.id}
            index={i}
            session={session}
            errors={errors}
            onChange={(patch) =>
              updateSessions((all) => all.map((s) => (s.id === session.id ? { ...s, ...patch } : s)))
            }
            onRemove={() => updateSessions((all) => all.filter((s) => s.id !== session.id))}
          />
        ))}
        <Button
          title="+ Trainingseinheit hinzufügen"
          variant="secondary"
          onPress={() => updateSessions((all) => [...all, emptySession()])}
        />
      </Section>

      <Section title="Zusatztraining">
        <MultiChips
          label="Welche Ausrüstung hast du für Zusatztraining?"
          options={EQUIPMENT}
          values={draft.equipment}
          onChange={(equipment) => set({ equipment })}
          optional
        />
        <TextField
          label="Sonstige Ausrüstung"
          optional
          value={draft.equipmentOther}
          onChangeText={(equipmentOther) => set({ equipmentOther })}
          error={errors.equipmentOther}
          maxLength={INPUT_LIMITS.short}
        />
        <TextField
          label="Verletzungen oder Beschwerden"
          optional
          value={draft.injuries}
          onChangeText={(injuries) => set({ injuries })}
          error={errors.injuries}
          maxLength={INPUT_LIMITS.long}
          placeholder="z. B. linkes Knie, keine tiefen Kniebeugen"
          multiline
        />
      </Section>

      <Section title="Ernährung">
        <YesNo
          label="Möchtest du einen Ernährungsplan?"
          value={draft.nutritionWanted}
          onChange={(nutritionWanted) => set({ nutritionWanted })}
          error={errors.nutritionWanted}
        />
        {draft.nutritionWanted ? (
          <>
            <ChoiceChips
              label="Ernährungsform"
              options={DIETS}
              value={draft.diet}
              onChange={(diet) => set({ diet })}
              error={errors.diet}
            />
            {draft.diet === 'andere' ? (
              <TextField
                label="Welche Ernährungsform?"
                value={draft.dietOther}
                onChangeText={(dietOther) => set({ dietOther })}
                maxLength={INPUT_LIMITS.short}
                placeholder="z. B. koscher, Low Carb, Paleo"
                error={errors.dietOther}
              />
            ) : null}
            <MultiChips
              label="Unverträglichkeiten / Allergien"
              options={INTOLERANCES}
              values={draft.intolerances}
              onChange={(intolerances) => set({ intolerances })}
              optional
            />
            <TextField
              label="Weitere Unverträglichkeiten"
              optional
              value={draft.intolerancesOther}
              onChangeText={(intolerancesOther) => set({ intolerancesOther })}
              error={errors.intolerancesOther}
              maxLength={INPUT_LIMITS.short}
            />
            <TextField
              label="Was isst du nicht gern?"
              optional
              value={draft.dislikes}
              onChangeText={(dislikes) => set({ dislikes })}
              error={errors.dislikes}
              maxLength={INPUT_LIMITS.long}
              placeholder="z. B. Pilze, Brokkoli"
              multiline
            />
          </>
        ) : null}
      </Section>

      <Section
        title="Weightcut"
        hint="Ein Weightcut ist das kurzfristige Abkochen von Gewicht vor dem Wiegen. Die App plant ihn nur innerhalb fester Sicherheitsgrenzen."
      >
        <YesNo
          label="Planst du einen Weightcut?"
          value={draft.weightCutWanted}
          onChange={(weightCutWanted) => set({ weightCutWanted })}
          error={errors.weightCutWanted}
        />
      </Section>

      <Disclaimer />

      {errorCount > 0 ? (
        <Text style={styles.errorFooter}>Bitte prüfe die rot markierten Felder ({errorCount}).</Text>
      ) : null}
      <Button title="Speichern und weiter" onPress={onSubmit} />
      <Text style={styles.saveNote}>Deine Eingaben werden automatisch auf diesem Gerät gespeichert.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: {
    padding: 20,
    gap: 16,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: 48,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  errorBanner: {
    backgroundColor: colors.errorBg,
    borderColor: colors.error,
    borderWidth: 1,
    borderRadius: radius,
    padding: 14,
  },
  errorBannerText: { color: colors.error, fontWeight: '600', fontSize: 15 },
  errorFooter: { color: colors.error, fontWeight: '600', textAlign: 'center' },
  saveNote: { fontSize: 13, color: colors.textFaint, textAlign: 'center' },
});
