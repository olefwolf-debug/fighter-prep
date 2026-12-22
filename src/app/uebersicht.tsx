import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Disclaimer } from '@/components/disclaimer';
import { Button, Section } from '@/components/form';
import { PlanBasisView } from '@/components/plan-basis-view';
import { WeightHero } from '@/components/weight-hero';
import { localIsoDate } from '@/lib/calendar';
import { fightWeek } from '@/lib/nutrition/fight-week';
import { calcPlanBasis } from '@/lib/calc/plan-basis';
import { formatGermanDate } from '@/lib/profile-validation';
import { loadProfile, loadWeightDiary, loadWeightProgress } from '@/lib/storage';
import type { WeightDiary } from '@/lib/weight/diary';
import { daysBetween, progressBasis, type WeightProgress } from '@/lib/weight/progress';
import { themed } from '@/theme';
import { COMEBACK_REASONS, EXPERIENCES, PAUSE_LENGTHS, WEEKDAYS, dietLabel, isKnownSport, type FighterProfile } from '@/types/profile';

const fmt = (n: number) => n.toLocaleString('de-DE');

function Row({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export default function SummaryScreen() {
  const styles = useStyles();
  const [profile, setProfile] = useState<FighterProfile | null | undefined>(undefined);
  const [progress, setProgress] = useState<WeightProgress | null>(null);
  const [diary, setDiary] = useState<WeightDiary | null>(null);

  // Bei jedem Öffnen der Seite neu laden (z. B. nach "Daten bearbeiten").
  useFocusEffect(
    useCallback(() => {
      loadProfile().then(async (p) => {
        setProgress(await loadWeightProgress(p, localIsoDate(new Date())));
        // Das Tagebuch gibt es erst ab 18.
        setDiary(p && p.age >= 18 ? await loadWeightDiary() : null);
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
        <Text style={styles.empty}>Noch keine Daten gespeichert.</Text>
        <Button title="Daten eingeben" onPress={() => router.replace('/eingabe')} />
      </View>
    );
  }

  if (!isKnownSport(profile.sport)) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>
          Die Kampfsportart „{profile.sport}“ gibt es in der App nicht mehr. Bitte wähle eine Sportart aus der Liste – dann wird dein Plan
          passend erstellt.
        </Text>
        <Button title="Sportart wählen" onPress={() => router.push({ pathname: '/eingabe', params: { bearbeiten: '1' } })} />
      </View>
    );
  }

  const dayLabel = (d: string) => WEEKDAYS.find((w) => w.value === d)?.label ?? d;

  // Mit Gewichts-Tagebuch dieselben Ziele wie im Ernährungsplan.
  const todayIso = localIsoDate(new Date());
  // In der Kampfwoche zählt das Gewicht zu ihrem Beginn (wie im Ernährungsplan).
  const fight = fightWeek(profile, todayIso, null, progress);
  const basis =
    fight.kind === 'ok' || fight.kind === 'nicht-erreichbar' ? fight.basis : progress ? progressBasis(profile, progress, todayIso) : calcPlanBasis(profile);

  const last = diary?.entries.at(-1) ?? null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <WeightHero
        nowKg={last?.kg ?? profile.currentWeightKg}
        dateIso={last?.date ?? null}
        startKg={diary?.start?.kg ?? profile.currentWeightKg}
        targetKg={profile.targetWeightKg}
        daysToFight={profile.fightDate ? daysBetween(todayIso, profile.fightDate) : null}
      />
      {profile.age >= 18 ? <Button title="Gewicht eintragen" onPress={() => router.push('/gewicht')} /> : null}

      <Text style={styles.heading}>Deine Eckdaten</Text>
      {fight.kind === 'ok' && fight.week.fightWeek?.cut && profile.nutrition.wanted ? (
        <Text style={styles.next}>Kampfwoche: Was du an welchem Tag isst und trinkst, steht im Ernährungsplan. Die Tageswerte hier gelten nur für normale Tage.</Text>
      ) : null}
      {fight.kind === 'wiegen' ? (
        <Text style={styles.next}>
          {profile.nutrition.wanted ? 'Ab dem Wiegetag rechnet die App hier nicht mehr. Was du bis zum Kampf isst und trinkst, steht im Ernährungsplan.' : 'Ab dem Wiegetag rechnet die App hier nicht mehr. Iss und trink normal und so, wie du es kennst.'}
        </Text>
      ) : (
        <PlanBasisView basis={basis} />
      )}

      <Section title="Deine Pläne">
        <Button title="Trainingsplan" variant="secondary" onPress={() => router.push('/trainingsplan')} />
        {profile.nutrition.wanted ? <Button title="Ernährungsplan" variant="secondary" onPress={() => router.push('/ernaehrungsplan')} /> : null}
        {profile.age >= 18 && profile.weightCutWanted ? <Button title="Weightcut-Anleitung" variant="secondary" onPress={() => router.push('/weightcut')} /> : null}
        <Text style={styles.next}>In der Kampfwoche zeigt der Ernährungsplan auch Trinken und Salz, ab dem Wiegetag den Plan bis zum Kampf.</Text>
      </Section>

      <Text style={styles.heading}>Deine Angaben</Text>
      <Section title="Kampf">
        <Row label="Kampfsportart" value={profile.sport} />
        <Row label="Kampfdatum" value={profile.fightDate ? formatGermanDate(profile.fightDate) : 'noch keins'} />
        {profile.weighInHoursBeforeFight !== null ? (
          <Row label="Wiegen" value={`${fmt(profile.weighInHoursBeforeFight)} Std. vor dem Kampf`} />
        ) : null}
        <Button title="Kampfdatum hat sich geändert" variant="secondary" onPress={() => router.push('/kampf-geaendert')} />
      </Section>

      <Section title="Körperdaten">
        <Row label="Aktuelles Gewicht" value={`${fmt(profile.currentWeightKg)} kg`} />
        <Row label="Zielgewicht" value={profile.targetWeightKg !== null ? `${fmt(profile.targetWeightKg)} kg` : '–'} />
        <Row label="Größe" value={`${fmt(profile.heightCm)} cm`} />
        <Row
          label="Körperfett"
          value={profile.bodyFatPercent != null ? `${fmt(profile.bodyFatPercent)} %` : 'nicht angegeben (wird geschätzt)'}
        />
        <Row label="Alter" value={`${profile.age} Jahre`} />
        <Row label="Geschlecht" value={profile.sex === 'male' ? 'Männlich' : 'Weiblich'} />
      </Section>

      <Section title="Trainingsstand">
        <Row label="Erfahrung" value={EXPERIENCES.find((e) => e.value === (profile.experience ?? 'fortgeschritten'))?.label ?? '–'} />
        <Row
          label="Wiedereinstieg"
          value={
            profile.comeback
              ? `${COMEBACK_REASONS.find((r) => r.value === profile.comeback!.reason)?.label.split(' (')[0]}, Pause ${PAUSE_LENGTHS.find((p) => p.value === profile.comeback!.pause)?.label}`
              : 'Nein'
          }
        />
        {profile.comeback?.note ? <Row label="Was war los" value={profile.comeback.note} /> : null}
        {profile.comeback && profile.comeback.reason !== 'sonstiges' ? (
          <Row label="Freigabe" value={profile.comeback.clearance ? 'Ja' : 'Nein'} />
        ) : null}
      </Section>

      <Section title="Reguläres Training">
        {profile.trainingSessions.length === 0 ? (
          <Text style={styles.rowValue}>Keine festen Einheiten eingetragen.</Text>
        ) : (
          profile.trainingSessions.map((s) => (
            <Row
              key={s.id}
              label={`${dayLabel(s.day)}, ${s.startTime} Uhr`}
              value={`${s.durationMin} Min. · Intensität ${s.intensity}/10${s.type ? ` · ${s.type}` : ''}`}
            />
          ))
        )}
      </Section>

      <Section title="Zusatztraining">
        <Row label="Ausrüstung" value={profile.equipment.join(', ') || '–'} />
        <Row label="Verletzungen" value={profile.injuries || '–'} />
      </Section>

      <Section title="Ernährung & Weightcut">
        <Row label="Ernährungsplan" value={profile.nutrition.wanted ? 'Ja' : 'Nein'} />
        {profile.nutrition.wanted ? (
          <>
            <Row label="Ernährungsform" value={dietLabel(profile.nutrition)} />
            <Row label="Unverträglichkeiten" value={profile.nutrition.intolerances.join(', ') || '–'} />
            <Row label="Abneigungen" value={profile.nutrition.dislikes || '–'} />
            <Row label="Mahlzeiten pro Tag" value={String(profile.nutrition.mealsPerDay ?? 4)} />
            <Row label="Einkaufszettel" value={profile.nutrition.shoppingList ? 'Ja' : 'Nein'} />
          </>
        ) : null}
        <Row
          label="Weightcut"
          value={
            profile.fightDate === null
              ? 'kein Kampfdatum'
              : profile.weightCutWanted
                ? profile.cutSupervised
                  ? 'Ja, mit Betreuung'
                  : 'Ja'
                : 'Nein'
          }
        />
      </Section>

      <Section title="Deine Wünsche & Hinweise">
        <Text style={styles.wishes}>{profile.wishes?.trim() ? profile.wishes : '–'}</Text>
      </Section>

      <Button
        title="Meine Daten bearbeiten"
        variant="secondary"
        onPress={() => router.push({ pathname: '/eingabe', params: { bearbeiten: '1' } })}
      />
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
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowLabel: { fontSize: 15, color: colors.textMuted },
  rowValue: { fontSize: 15, color: colors.text, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  wishes: { fontSize: 15, color: colors.text, lineHeight: 21 },
  next: { fontSize: 14, color: colors.textFaint, textAlign: 'center', fontStyle: 'italic' },
}));
