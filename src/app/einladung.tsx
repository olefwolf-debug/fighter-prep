// Einladungscode eingeben: Der Server prüft ihn, erst dann wird er auf dem Gerät gespeichert.

import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { Button, Section, TextField } from '@/components/form';
import { t } from '@/i18n';
import { checkTesterCode } from '@/lib/api';
import { saveTesterCode } from '@/lib/storage';
import { normalizeCode } from '@/lib/tester-code';

export default function InvitationScreen() {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  const submit = async () => {
    setBusy(true);
    setError(undefined);
    try {
      await checkTesterCode(code);
      await saveTesterCode(code);
      if (router.canGoBack()) router.back();
      else router.replace('/uebersicht');
    } catch (e) {
      setError(e instanceof Error ? e.message : t('Unbekannter Fehler.'));
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Section title={t('Dein Einladungscode')} hint={t('Fighter Prep ist in der Testphase. Den Code bekommst du von der Person, die dich eingeladen hat. Gib ihn nicht weiter.')}>
        <TextField
          label={t('Einladungscode')}
          value={code}
          onChangeText={(text) => {
            setCode(text);
            setError(undefined);
          }}
          error={error}
          maxLength={40}
          placeholder="ABCD-EFGH-JKLM"
        />
        <Button title={busy ? t('Code wird geprüft …') : t('Code speichern')} onPress={submit} disabled={busy || normalizeCode(code) === ''} />
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
});
