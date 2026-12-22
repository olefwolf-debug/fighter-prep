// Datenschutz: Hinweise lesen, zustimmen oder widerrufen, alle Daten auf dem Gerät löschen.

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { Button, Checkbox, ErrorText, Section } from '@/components/form';
import { GuideCard } from '@/components/guide-sections';
import { OWN_CONSENT_AGE, PRIVACY_CONTACT, PRIVACY_READY, PRIVACY_SECTIONS } from '@/config/privacy';
import { t } from '@/i18n';
import { deleteSharedPdfs } from '@/lib/share/share-pdf';
import { deleteAllData, hasConsent, loadProfile, revokeConsent, saveConsent } from '@/lib/storage';
import { themed } from '@/theme';

export default function PrivacyScreen() {
  const styles = useStyles();
  const [state, setState] = useState<{ consent: boolean; young: boolean } | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [parents, setParents] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  const refresh = useCallback(async () => {
    const profile = await loadProfile();
    setState({ consent: await hasConsent(profile?.age ?? null), young: profile !== null && profile.age < OWN_CONSENT_AGE });
  }, []);
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const agree = async () => {
    await saveConsent(parents);
    if (router.canGoBack()) router.back();
    else refresh();
  };

  const revoke = async () => {
    await revokeConsent();
    setAgreed(false);
    setParents(false);
    refresh();
  };

  const deleteAll = async () => {
    setAsking(false);
    setError(undefined);
    try {
      await deleteAllData();
      await deleteSharedPdfs();
      router.dismissTo('/');
    } catch {
      setError(t('Das Löschen hat nicht ganz geklappt. Bitte versuche es noch einmal.'));
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {PRIVACY_SECTIONS.map((s) => (
        <GuideCard key={s.title} {...s} />
      ))}
      <GuideCard title={t('Wer ist verantwortlich?')} lines={[PRIVACY_CONTACT || t('Hier fehlen noch Name und Kontaktadresse.')]} />

      {state === null ? null : (
        <Section title={t('Deine Zustimmung')}>
          {state.consent ? (
            <>
              <Text style={styles.text}>{t('Du hast zugestimmt. Du kannst Pläne erstellen.')}</Text>
              <Button title={t('Zustimmung widerrufen')} variant="secondary" onPress={revoke} />
            </>
          ) : (
            <>
              <Checkbox
                label={t('Ich bin einverstanden, dass meine Angaben, auch Gesundheitsdaten wie Gewicht und Verletzungen, für meine Pläne an den Server und die KI von Anthropic geschickt werden. Sie können auch außerhalb der EU verarbeitet werden, zum Beispiel in den USA.')}
                value={agreed}
                onChange={setAgreed}
              />
              {state.young ? (
                <Checkbox label={t('Meine Eltern oder Sorgeberechtigten haben diese Seite gelesen und sind auch einverstanden.')} value={parents} onChange={setParents} />
              ) : null}
              <Button title={t('Zustimmen')} onPress={agree} disabled={!PRIVACY_READY || !agreed || (state.young && !parents)} />
            </>
          )}
        </Section>
      )}

      <Section title={t('Alle meine Daten löschen')}>
        <Text style={styles.text}>{t('Löscht Angaben, Pläne, Gewichts-Tagebuch, Einladungscode und Zustimmung von diesem Gerät. PDFs, die du schon geteilt oder woanders gespeichert hast, bleiben dort.')}</Text>
        <View>
          <Button title={t('Alle meine Daten löschen')} variant="danger" onPress={() => setAsking(true)} />
          <ErrorText error={error} />
        </View>
      </Section>

      <ConfirmDialog
        visible={asking}
        title={t('Wirklich alles löschen?')}
        message={t('Deine Angaben, Pläne und dein Gewichts-Tagebuch sind danach weg. Das lässt sich nicht rückgängig machen.')}
        confirmLabel={t('Alles löschen')}
        confirmWord={t('LÖSCHEN')}
        danger
        onConfirm={deleteAll}
        onCancel={() => setAsking(false)}
      />
    </ScrollView>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  container: { padding: 20, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  text: { fontSize: 15, color: colors.text, lineHeight: 22 },
}));
