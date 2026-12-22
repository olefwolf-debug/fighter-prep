// Bereich „Daten“: alles, was du eingegeben hast.

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Disclaimer } from '@/components/disclaimer';
import { Button, Section } from '@/components/form';
import { WEIGHTCUT_AVAILABLE } from '@/config/release';
import { loadProfile, loadTesterCode } from '@/lib/storage';
import { themed } from '@/theme';
import { COMEBACK_REASONS, EXPERIENCES, PAUSE_LENGTHS, WEEKDAYS, dietLabel, type FighterProfile } from '@/types/profile';
import { num, showDate, t } from '@/i18n';

const fmt = (n: number) => num(n);

function Row({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export default function DataScreen() {
  const styles = useStyles();
  const [profile, setProfile] = useState<FighterProfile | null | undefined>(undefined);

  const [hasCode, setHasCode] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadTesterCode().then((code) => setHasCode(code !== ''));
      loadProfile().then(setProfile);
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

  const dayLabel = (d: string) => WEEKDAYS.find((w) => w.value === d)?.label ?? d;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Button
        title={t('Meine Daten bearbeiten')}
        variant="secondary"
        onPress={() => router.push({ pathname: '/eingabe', params: { bearbeiten: '1' } })}
      />

      <Section title={t('Kampf')}>
        <Row label={t('Kampfsportart')} value={t(profile.sport)} />
        <Row label={t('Kampfdatum')} value={profile.fightDate ? showDate(profile.fightDate) : t('noch keins')} />
        {profile.fightTime ? <Row label={t('Uhrzeit des Kampfes')} value={profile.fightTime} /> : null}
        {profile.weighInHoursBeforeFight !== null ? (
          <Row label={t('Wiegen')} value={t('{0} Std. vor dem Kampf', fmt(profile.weighInHoursBeforeFight))} />
        ) : null}
        <Button title={t('Kampfdatum hat sich geändert')} variant="secondary" onPress={() => router.push('/kampf-geaendert')} />
      </Section>

      <Section title={t('Körperdaten')}>
        <Row label={t('Aktuelles Gewicht')} value={t('{0} kg', fmt(profile.currentWeightKg))} />
        <Row label={t('Zielgewicht')} value={profile.targetWeightKg !== null ? t('{0} kg', fmt(profile.targetWeightKg)) : '–'} />
        <Row label={t('Größe')} value={t('{0} cm', fmt(profile.heightCm))} />
        <Row
          label={t('Körperfett')}
          value={profile.bodyFatPercent != null ? `${fmt(profile.bodyFatPercent)} %` : t('nicht angegeben (wird geschätzt)')}
        />
        <Row label={t('Alter')} value={t('{0} Jahre', profile.age)} />
        <Row label={t('Geschlecht')} value={profile.sex === 'male' ? t('Männlich') : t('Weiblich')} />
      </Section>

      <Section title={t('Trainingsstand')}>
        <Row label={t('Erfahrung')} value={t(EXPERIENCES.find((e) => e.value === (profile.experience ?? 'fortgeschritten'))?.label ?? '–')} />
        <Row
          label={t('Wiedereinstieg')}
          value={
            profile.comeback
              ? t('{0}, Pause {1}', t(COMEBACK_REASONS.find((r) => r.value === profile.comeback!.reason)?.label ?? '–').split(' (')[0], t(PAUSE_LENGTHS.find((p) => p.value === profile.comeback!.pause)?.label ?? '–'))
              : t('Nein')
          }
        />
        {profile.comeback?.note ? <Row label={t('Was war los')} value={profile.comeback.note} /> : null}
        {profile.comeback && profile.comeback.reason !== 'sonstiges' ? (
          <Row label={t('Freigabe')} value={profile.comeback.clearance ? t('Ja') : t('Nein')} />
        ) : null}
      </Section>

      <Section title={t('Reguläres Training')}>
        {profile.trainingSessions.length === 0 ? (
          <Text style={styles.rowValue}>{t('Keine festen Einheiten eingetragen.')}</Text>
        ) : (
          profile.trainingSessions.map((s) => (
            <Row
              key={s.id}
              label={t('{0}, {1} Uhr', t(dayLabel(s.day)), s.startTime)}
              value={`${t('{0} Min. · Intensität {1}/10', s.durationMin, s.intensity)}${s.type ? ` · ${s.type}` : ''}`}
            />
          ))
        )}
      </Section>

      <Section title={t('Zusatztraining')}>
        <Row label={t('Ausrüstung')} value={profile.equipment.map((e) => t(e)).join(', ') || '–'} />
        <Row label={t('Verletzungen')} value={profile.injuries || '–'} />
      </Section>

      <Section title={WEIGHTCUT_AVAILABLE ? t('Ernährung & Weightcut') : t('Ernährung')}>
        <Row label={t('Ernährungsplan')} value={profile.nutrition.wanted ? t('Ja') : t('Nein')} />
        {profile.nutrition.wanted ? (
          <>
            <Row label={t('Ernährungsform')} value={t(dietLabel(profile.nutrition))} />
            <Row label={t('Unverträglichkeiten')} value={profile.nutrition.intolerances.map((e) => t(e)).join(', ') || '–'} />
            <Row label={t('Abneigungen')} value={profile.nutrition.dislikes || '–'} />
            <Row label={t('Mahlzeiten pro Tag')} value={String(profile.nutrition.mealsPerDay ?? 4)} />
            <Row label={t('Einkaufszettel')} value={profile.nutrition.shoppingList ? t('Ja') : t('Nein')} />
          </>
        ) : null}
        {WEIGHTCUT_AVAILABLE ? (
          <Row
            label={t('Weightcut')}
            value={
              profile.fightDate === null
                ? t('kein Kampfdatum')
                : profile.weightCutWanted
                  ? profile.cutSupervised
                    ? t('Ja, mit Betreuung')
                    : t('Ja')
                  : t('Nein')
            }
          />
        ) : null}
      </Section>

      <Section title={t('Deine Wünsche & Hinweise')}>
        <Text style={styles.wishes}>{profile.wishes?.trim() ? profile.wishes : '–'}</Text>
      </Section>

      {hasCode ? (
        <Section title={t('Testphase')}>
          <Row label={t('Einladungscode')} value={t('eingetragen')} />
          <Button title={t('Einladungscode ändern')} variant="secondary" onPress={() => router.push('/einladung')} />
        </Section>
      ) : null}

      <Section title={t('Datenschutz')}>
        <Text style={styles.wishes}>{t('Welche Daten wohin gehen, deine Zustimmung und alles löschen.')}</Text>
        <Button title={t('Datenschutz öffnen')} variant="secondary" onPress={() => router.push('/datenschutz')} />
      </Section>

      <Disclaimer />
    </ScrollView>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  empty: { fontSize: 16, color: colors.textMuted },
  container: { padding: 20, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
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
}));
