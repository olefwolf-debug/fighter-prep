// Kasten, wenn ein Plan nicht erstellt werden konnte. Fehlt nur Zustimmung oder Einladungscode, führt ein Knopf direkt dorthin.

import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/form';
import { CONSENT_NEEDED_TEXT } from '@/config/privacy';
import { msg, t } from '@/i18n';
import { hasConsent, loadTesterCode } from '@/lib/storage';
import { CODE_NEEDED_TEXT } from '@/lib/tester-code';
import { radius, themed } from '@/theme';

interface Fix {
  text: string;
  button: string;
  to: Href;
  /** Kein Fehler, sondern ein normaler Schritt: neutraler Kasten statt rot. */
  step: boolean;
  /** Aktueller Stand. Ändert er sich, ist die Meldung erledigt und verschwindet. */
  read: () => Promise<string>;
}

const FIXES: Fix[] = [
  { text: CONSENT_NEEDED_TEXT, button: msg('Datenschutz lesen und zustimmen'), to: '/datenschutz', step: true, read: async () => String(await hasConsent(null)) },
  { text: CODE_NEEDED_TEXT, button: msg('Einladungscode eingeben'), to: '/einladung', step: false, read: loadTesterCode },
];

export function PlanError({ error }: { error: string | null }) {
  return error ? <ErrorBox key={error} error={error} /> : null;
}

function ErrorBox({ error }: { error: string }) {
  const styles = useStyles();
  const fix = FIXES.find((f) => error.includes(t(f.text)));
  const [seen, setSeen] = useState<{ first: string; now: string } | null>(null);
  useFocusEffect(
    useCallback(() => {
      fix?.read().then((now) => setSeen((s) => ({ first: s?.first ?? now, now })));
    }, [fix]),
  );
  if (seen && seen.now !== seen.first) return null;
  return (
    <View style={[styles.box, fix?.step && styles.step]}>
      <Text style={[styles.text, fix?.step && styles.stepText]}>{error}</Text>
      {fix ? <Button title={t(fix.button)} variant={fix.step ? 'primary' : 'secondary'} onPress={() => router.push(fix.to)} /> : null}
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  box: { backgroundColor: colors.errorBg, borderColor: colors.error, borderWidth: 1, borderRadius: radius, padding: 14, gap: 12 },
  text: { color: colors.error, fontSize: 14, lineHeight: 20 },
  step: { backgroundColor: colors.cardInset, borderColor: colors.line },
  stepText: { color: colors.text, fontSize: 15, lineHeight: 21 },
}));
