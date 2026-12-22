import { MINORS_ALLOWED, WEIGHTCUT_AVAILABLE } from '@/config/release';
import { INPUT_LIMITS } from '@/config/input-limits';
import { MEALS } from '@/config/safety-config';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { Disclaimer } from '@/components/disclaimer';
import { Button, Checkbox, ChoiceChips, MultiChips, Section, TextField, YesNo } from '@/components/form';
import { WeighInDayField } from '@/components/weigh-in-day';
import { DateField } from '@/components/picker-field';
import { FightFormatFields } from '@/components/fight-format-fields';
import { AvailabilityEditor } from '@/components/availability-editor';
import { FightTimeField } from '@/components/fight-time-field';
import { SessionEditor } from '@/components/session-editor';
import { fightChanged, isOutdated } from '@/lib/plan-store';
import {
  applyDraftPatch,
  draftAvailabilityHint,
  formatGermanDate,
  profileToDraft,
  validateDraft,
  visibleFields,
  type ValidationErrors,
} from '@/lib/profile-validation';
import { loadDraft, loadProfile, loadTrainingPlan, saveDraft, saveProfile, type StoredTrainingPlan } from '@/lib/storage';
import { radius, themed } from '@/theme';
import {
  COMEBACK_REASONS,
  DIETS,
  EQUIPMENT,
  EXPERIENCES,
  INTOLERANCES,
  PAUSE_LENGTHS,
  SPORTS,
  emptyDraft,
  emptySession,
  type FighterProfile,
  type ProfileDraft,
  type SessionDraft,
} from '@/types/profile';
import { decimal, msg, showDate, t } from '@/i18n';

const WEIGH_IN_PRESETS = [
  { value: '2', label: msg('Am Kampftag (ca. 2 Std.)') },
  { value: '24', label: msg('Am Vortag (ca. 24 Std.)') },
  { value: '30', label: msg('Vortag morgens (ca. 30 Std.)') },
];

const MEAL_OPTIONS = Array.from({ length: MEALS.max - MEALS.min + 1 }, (_, i) => {
  const n = String(MEALS.min + i);
  return { value: n, label: n };
});

export default function InputScreen() {
  const styles = useStyles();
  const { bearbeiten } = useLocalSearchParams<{ bearbeiten?: string }>();
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [savedProfile, setSavedProfile] = useState<FighterProfile | null>(null);
  const [stored, setStored] = useState<StoredTrainingPlan | null>(null);
  const [askRecreate, setAskRecreate] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  // Gespeicherte Eingaben laden. „Meine Daten bearbeiten“: Formular mit den gespeicherten Werten vorausfüllen.
  useEffect(() => {
    Promise.all([loadDraft(), loadProfile(), loadTrainingPlan()]).then(([saved, profile, plan]) => {
      setSavedProfile(profile);
      setStored(plan);
      if (bearbeiten && profile) setDraft(profileToDraft(profile));
      else setDraft(saved ?? emptyDraft());
    });
  }, [bearbeiten]);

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
  // applyDraftPatch leert abhängige Felder (z. B. Einkaufszettel bei Ernährungsplan „Nein“).
  const set = (patch: Partial<ProfileDraft>) => setDraft((d) => (d ? applyDraftPatch(d, patch) : d));
  const show = visibleFields(draft);
  // Gibt es schon einen Plan, laufen Änderungen am Kampftermin über „Kampfdatum hat sich geändert“.
  const fightLocked = stored !== null && savedProfile !== null;
  const updateSessions = (fn: (sessions: SessionDraft[]) => SessionDraft[]) =>
    setDraft((d) => (d ? { ...d, sessions: fn(d.sessions) } : d));
  const errorCount = Object.keys(errors).length;

  const onSubmit = async () => {
    // Kampftermin gesperrt: immer die gespeicherten Werte verwenden.
    const toCheck = fightLocked && savedProfile ? { ...draft, ...fightFieldsOf(savedProfile) } : draft;
    const result = validateDraft(toCheck);
    setErrors(result.errors);
    if (!result.profile) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    let profile = result.profile;
    if (fightLocked && savedProfile && fightChanged(profile, savedProfile)) {
      profile = { ...profile, fightDate: savedProfile.fightDate, weighInHoursBeforeFight: savedProfile.weighInHoursBeforeFight, weighInDaysBeforeFight: savedProfile.weighInDaysBeforeFight };
    }
    await saveProfile(profile);
    // Plan vorhanden und etwas Planrelevantes geändert → Plan ist veraltet; fragen, ob neu erstellen.
    if (isOutdated(stored, profile)) {
      setAskRecreate(true);
      return;
    }
    router.dismissTo('/uebersicht');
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
          <Text style={styles.errorBannerText}>{t('Bitte prüfe die rot markierten Felder ({0}).', errorCount)}</Text>
        </View>
      ) : null}

      <Section title={t('Kampf')}>
        <ChoiceChips
          label={t('Kampfsportart')}
          options={SPORTS.map((s) => ({ value: s, label: s }))}
          value={draft.sport}
          onChange={(sport) => set({ sport })}
          error={errors.sport}
        />
        <FightFormatFields draft={draft} errors={errors} set={set} />
        {fightLocked && savedProfile ? (
          <View style={styles.lockedBox}>
            <Text style={styles.lockedText}>
              {savedProfile.fightDate
                ? t('Kampf am {0}, Wiegen {1} Std. vorher.', showDate(savedProfile.fightDate), decimal(savedProfile.weighInHoursBeforeFight ?? 0))
                : t('Noch kein Kampfdatum.')}
            </Text>
            <Text style={styles.lockedHint}>{t('Du hast schon einen Plan. Ein neues Kampfdatum trägst du hier ein – dann wird dein Plan neu erstellt:')}</Text>
            <Button title={t('Kampfdatum hat sich geändert')} variant="secondary" onPress={() => router.push('/kampf-geaendert')} />
            {savedProfile.fightDate ? <FightTimeField draft={draft} errors={errors} set={set} /> : null}
          </View>
        ) : (
          <>
            <Checkbox
              label={t('Ich habe noch kein Kampfdatum')}
              value={draft.noFightDate === true}
              onChange={(noFightDate) => set({ noFightDate })}
            />
            {show.fightFields ? (
              <>
                <DateField
                  label={t('Datum des Kampfs')}
                  value={draft.fightDate}
                  onChange={(fightDate) => set({ fightDate })}
                  error={errors.fightDate}
                />
                <FightTimeField draft={draft} errors={errors} set={set} />
                <ChoiceChips
                  label={t('Wann ist das Wiegen?')}
                  options={WEIGH_IN_PRESETS}
                  value={draft.weighInHours}
                  onChange={(weighInHours) => set({ weighInHours, weighInDay: weighInHours === '30' ? '1' : '' })}
                />
                <TextField
                  label={t('Stunden zwischen Wiegen und Kampf')}
                  value={draft.weighInHours}
                  onChangeText={(weighInHours) => set({ weighInHours })}
                  placeholder="24"
                  suffix={t('Std.')}
                  inputMode="decimal"
                  error={errors.weighInHours}
                  width={200}
                />
                <WeighInDayField hours={draft.weighInHours} value={draft.weighInDay ?? ''} onChange={(weighInDay) => set({ weighInDay })} error={errors.weighInDay} />
              </>
            ) : (
              <Text style={styles.note}>{t('Ohne Kampfdatum bekommst du einen allgemeinen Trainingsblock und Ernährung zum Gewicht halten – keinen Weightcut.')}</Text>
            )}
          </>
        )}
      </Section>

      <Section title={t('Körperdaten')}>
        <View style={styles.row}>
          <TextField
            label={t('Aktuelles Gewicht')}
            value={draft.currentWeight}
            onChangeText={(currentWeight) => set({ currentWeight })}
            placeholder="72,5"
            suffix={t('kg')}
            inputMode="decimal"
            error={errors.currentWeight}
            hint={t('Morgens, nach dem Toilettengang, gut getrunken')}
            width={200}
          />
          <TextField
            label={draft.noFightDate ? t('Zielgewicht') : t('Zielgewicht beim Wiegen')}
            optional={draft.noFightDate === true}
            value={draft.targetWeight}
            onChangeText={(targetWeight) => set({ targetWeight })}
            placeholder="70"
            suffix={t('kg')}
            inputMode="decimal"
            error={errors.targetWeight}
            width={200}
          />
        </View>
        <View style={styles.row}>
          <TextField
            label={t('Größe')}
            value={draft.height}
            onChangeText={(height) => set({ height })}
            placeholder="178"
            suffix={t('cm')}
            inputMode="numeric"
            error={errors.height}
            width={200}
          />
          <TextField
            label={t('Alter')}
            value={draft.age}
            onChangeText={(age) => set({ age })}
            placeholder="25"
            suffix={t('Jahre')}
            inputMode="numeric"
            error={errors.age}
            hint={MINORS_ALLOWED || errors.age ? undefined : t('Diese Testversion ist erst ab 18 Jahren.')}
            width={200}
          />
        </View>
        <TextField
          label={t('Körperfett')}
          optional
          value={draft.bodyFat ?? ''}
          onChangeText={(bodyFat) => set({ bodyFat })}
          placeholder="z. B. 14"
          suffix="%"
          inputMode="decimal"
          error={errors.bodyFat}
          hint={t('Wenn gemessen (z. B. Körperfettwaage, Caliper, DEXA). Ohne Wert schätzen wir – dann rechnen wir vorsichtiger.')}
        />
        <ChoiceChips
          label={t('Geschlecht')}
          options={[
            { value: 'male', label: t('Männlich') },
            { value: 'female', label: t('Weiblich') },
          ]}
          value={draft.sex}
          onChange={(sex) => set({ sex })}
          error={errors.sex}
        />
      </Section>

      <Section title={t('Dein Trainingsstand')}>
        <ChoiceChips
          label={t('Erfahrungsstand')}
          options={EXPERIENCES}
          value={draft.experience ?? ''}
          onChange={(experience) => set({ experience })}
          error={errors.experience}
        />
        <Checkbox
          label={t('Wiedereinstieg nach einer Pause')}
          value={draft.comebackWanted === true}
          onChange={(comebackWanted) => set({ comebackWanted })}
        />
        {show.comebackFields ? (
          <>
            <ChoiceChips
              label={t('Grund der Pause')}
              options={COMEBACK_REASONS}
              value={draft.comebackReason ?? ''}
              onChange={(comebackReason) => set({ comebackReason })}
              error={errors.comebackReason}
            />
            <ChoiceChips
              label={t('Dauer der Pause')}
              options={PAUSE_LENGTHS}
              value={draft.comebackPause ?? ''}
              onChange={(comebackPause) => set({ comebackPause })}
              error={errors.comebackPause}
            />
            <TextField
              label={t('Was war los? Was sollen wir beachten?')}
              optional
              value={draft.comebackNote ?? ''}
              onChangeText={(comebackNote) => set({ comebackNote })}
              error={errors.comebackNote}
              maxLength={INPUT_LIMITS.note}
              counter
              placeholder={t('z. B. Bänderriss rechts, Sprünge tun noch weh')}
              multiline
            />
            {show.comebackClearance ? (
              <YesNo
                label={t('Hast du eine ärztliche bzw. physiotherapeutische Freigabe fürs Training?')}
                value={draft.comebackClearance ?? null}
                onChange={(comebackClearance) => set({ comebackClearance })}
                error={errors.comebackClearance}
              />
            ) : null}
          </>
        ) : null}
      </Section>

      <Section
        title={t('Reguläres Training')}
        hint={t('Trage deine festen Einheiten pro Woche ein (z. B. Vereinstraining). Der Plan ergänzt nur zusätzliche Einheiten.')}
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
          title={t('+ Trainingseinheit hinzufügen')}
          variant="secondary"
          onPress={() => updateSessions((all) => [...all, emptySession()])}
        />
      </Section>

      <Section title={t('Zusatztraining')}>
        <AvailabilityEditor draft={draft} errors={errors} onChange={set} hint={draftAvailabilityHint(draft)} />
        <MultiChips
          label={t('Welche Ausrüstung hast du für Zusatztraining?')}
          options={EQUIPMENT}
          values={draft.equipment}
          onChange={(equipment) => set({ equipment })}
          optional
        />
        <TextField
          label={t('Sonstige Ausrüstung')}
          optional
          value={draft.equipmentOther}
          onChangeText={(equipmentOther) => set({ equipmentOther })}
          error={errors.equipmentOther}
          maxLength={INPUT_LIMITS.short}
        />
        <TextField
          label={t('Verletzungen oder Beschwerden')}
          optional
          value={draft.injuries}
          onChangeText={(injuries) => set({ injuries })}
          error={errors.injuries}
          maxLength={INPUT_LIMITS.long}
          placeholder={t('z. B. linkes Knie, keine tiefen Kniebeugen')}
          multiline
        />
      </Section>

      <Section title={t('Ernährung')}>
        <YesNo
          label={t('Möchtest du einen Ernährungsplan?')}
          value={draft.nutritionWanted}
          onChange={(nutritionWanted) => set({ nutritionWanted })}
          error={errors.nutritionWanted}
        />
        {show.shoppingList ? (
          <YesNo
            label={t('Wöchentlichen Einkaufszettel erstellen?')}
            value={draft.shoppingList === true}
            onChange={(shoppingList) => set({ shoppingList })}
          />
        ) : null}
        {draft.nutritionWanted ? (
          <>
            <ChoiceChips
              label={t('Mahlzeiten pro Tag')}
              options={MEAL_OPTIONS}
              value={draft.mealsPerDay ?? String(MEALS.default)}
              onChange={(mealsPerDay) => set({ mealsPerDay })}
            />
            <Text style={styles.note}>{t('Mindestens 4, damit sich das Eiweiß gut über den Tag verteilt und an Trainingstagen eine Mahlzeit vor und eine nach dem Training passt.')}</Text>
            <ChoiceChips
              label={t('Ernährungsform')}
              options={DIETS}
              value={draft.diet}
              onChange={(diet) => set({ diet })}
              error={errors.diet}
            />
            {draft.diet === 'andere' ? (
              <TextField
                label={t('Welche Ernährungsform?')}
                value={draft.dietOther}
                onChangeText={(dietOther) => set({ dietOther })}
                maxLength={INPUT_LIMITS.short}
                placeholder={t('z. B. koscher, Low Carb, Paleo')}
                error={errors.dietOther}
              />
            ) : null}
            <MultiChips
              label={t('Unverträglichkeiten / Allergien')}
              options={INTOLERANCES}
              values={draft.intolerances}
              onChange={(intolerances) => set({ intolerances })}
              optional
            />
            <TextField
              label={t('Weitere Unverträglichkeiten')}
              optional
              value={draft.intolerancesOther}
              onChangeText={(intolerancesOther) => set({ intolerancesOther })}
              error={errors.intolerancesOther}
              maxLength={INPUT_LIMITS.short}
            />
            <TextField
              label={t('Was isst du nicht gern?')}
              optional
              value={draft.dislikes}
              onChangeText={(dislikes) => set({ dislikes })}
              error={errors.dislikes}
              maxLength={INPUT_LIMITS.long}
              placeholder={t('z. B. Pilze, Brokkoli')}
              multiline
            />
          </>
        ) : null}
      </Section>

      {show.weightCut ? (
        <Section
          title={t('Weightcut')}
          hint={t('Ein Weightcut ist das kurzfristige Abkochen von Gewicht vor dem Wiegen. Die App plant ihn nur innerhalb fester Sicherheitsgrenzen.')}
        >
          <YesNo
            label={t('Planst du einen Weightcut?')}
            value={draft.weightCutWanted}
            onChange={(weightCutWanted) => set({ weightCutWanted })}
            error={errors.weightCutWanted}
          />
          {show.cutSupervised ? (
            <>
              <Text style={styles.note}>{t('Als Anfänger bekommst du einen kleineren Weightcut als erfahrene Kämpfer. Der Grund: Du weißt noch nicht, wie dein Körper darauf reagiert, und erkennst Warnzeichen schwerer. Weniger trinken und schwitzen plant die App deshalb nicht ein. Außerdem brauchst du qualifizierte Betreuung (Trainer:in, Ärztin/Arzt oder Ernährungsfachkraft).')}</Text>
              <Checkbox
                label={t('Ich mache den Weightcut mit qualifizierter Betreuung')}
                value={draft.cutSupervised === true}
                onChange={(cutSupervised) => set({ cutSupervised })}
              />
            </>
          ) : null}
        </Section>
      ) : null}
      {!WEIGHTCUT_AVAILABLE && !draft.noFightDate ? (
        <Section title={t('Weightcut')}>
          <Text style={styles.note}>{t('Diese Testversion plant keinen Weightcut, sondern nur das Abnehmen über die Ernährung. Mach keinen Weightcut auf eigene Faust.')}</Text>
        </Section>
      ) : null}

      <Section
        title={t('Deine Wünsche & Hinweise')}
        hint={t('Was sollen wir bei deinem Training und deiner Ernährung noch beachten? Z. B. Lieblingsgerichte, Trainingsgeräte zu Hause, Tage ohne Zeit, Übungen, die du nicht magst.')}
      >
        <TextField
          label={t('Wünsche & Hinweise')}
          optional
          value={draft.wishes ?? ''}
          onChangeText={(wishes) => set({ wishes })}
          error={errors.wishes}
          maxLength={INPUT_LIMITS.wishes}
          counter
          multiline
          placeholder={t('z. B. Training lieber morgens, kein Fisch')}
          hint={t('Sicherheitsgrenzen der App (z. B. beim Gewichtsverlust) können hierüber nicht verändert werden.')}
        />
      </Section>

      <Disclaimer />

      {errorCount > 0 ? (
        <Text style={styles.errorFooter}>{t('Bitte prüfe die rot markierten Felder ({0}).', errorCount)}</Text>
      ) : null}
      <Button title={t('Speichern und weiter')} onPress={onSubmit} />
      <Text style={styles.saveNote}>{t('Deine Eingaben werden automatisch auf diesem Gerät gespeichert.')}</Text>

      <ConfirmDialog
        visible={askRecreate}
        title={t('Deine Daten haben sich geändert')}
        message={t('Soll dein Plan neu erstellt werden? Bis dahin ist dein bisheriger Plan als „veraltet“ markiert.')}
        confirmLabel={t('Neu erstellen')}
        cancelLabel={t('Später')}
        onConfirm={() => {
          setAskRecreate(false);
          router.push({ pathname: '/trainingsplan', params: { neu: '1' } });
        }}
        onCancel={() => {
          setAskRecreate(false);
          router.dismissTo('/uebersicht');
        }}
      />
    </ScrollView>
  );
}

/** Kampftermin-Felder aus dem gespeicherten Profil (wenn sie im Formular gesperrt sind). */
function fightFieldsOf(p: FighterProfile): Partial<ProfileDraft> {
  return {
    noFightDate: p.fightDate === null,
    fightDate: p.fightDate ? formatGermanDate(p.fightDate) : '',
    weighInHours: p.weighInHoursBeforeFight === null ? '' : decimal(p.weighInHoursBeforeFight),
    weighInDay: p.weighInDaysBeforeFight == null ? '' : String(p.weighInDaysBeforeFight),
  };
}

const useStyles = themed((colors) => StyleSheet.create({
  note: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  lockedBox: { gap: 8 },
  lockedText: { fontSize: 15, fontWeight: '600', color: colors.text },
  lockedHint: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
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
  saveNote: { fontSize: 14, color: colors.textFaint, textAlign: 'center' },
}));
