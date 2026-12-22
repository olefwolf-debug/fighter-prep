// Fehlerkasten beim Erstellen von Plänen. Fehlt der Einladungscode, führt ein Knopf direkt zur Eingabe.

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/form';
import { t } from '@/i18n';
import { loadTesterCode } from '@/lib/storage';
import { CODE_NEEDED_TEXT } from '@/lib/tester-code';
import { radius, themed } from '@/theme';

export function PlanError({ error }: { error: string | null }) {
  return error ? <ErrorBox error={error} /> : null;
}

function ErrorBox({ error }: { error: string }) {
  const styles = useStyles();
  const needsCode = error.includes(t(CODE_NEEDED_TEXT));
  // Wurde inzwischen ein anderer Code gespeichert, ist die Meldung erledigt und verschwindet.
  const [codes, setCodes] = useState<{ first: string; now: string } | null>(null);
  useFocusEffect(
    useCallback(() => {
      loadTesterCode().then((now) => setCodes((c) => ({ first: c?.first ?? now, now })));
    }, []),
  );
  if (needsCode && codes && codes.now !== codes.first) return null;
  return (
    <View style={styles.box}>
      <Text style={styles.text}>{error}</Text>
      {needsCode ? <Button title={t('Einladungscode eingeben')} variant="secondary" onPress={() => router.push('/einladung')} /> : null}
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  box: { backgroundColor: colors.errorBg, borderColor: colors.error, borderWidth: 1, borderRadius: radius, padding: 14, gap: 12 },
  text: { color: colors.error, fontSize: 14, lineHeight: 20 },
}));
