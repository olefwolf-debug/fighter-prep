import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Disclaimer } from '@/components/disclaimer';
import { Button } from '@/components/form';
import { VorschauBanner } from '@/components/vorschau-banner';
import { IS_VORSCHAU, demoProfile } from '@/lib/demo';
import { loadProfile, saveDraft, saveProfile } from '@/lib/storage';
import { themed } from '@/theme';
import { t } from '@/i18n';

export default function StartScreen() {
  const styles = useStyles();
  const [hasProfile, setHasProfile] = useState(false);

  // Bei jedem Zurückkommen neu nachsehen: Vielleicht wurden gerade erst Daten eingegeben.
  useFocusEffect(
    useCallback(() => {
      loadProfile().then((p) => setHasProfile(p !== null));
    }, []),
  );

  const loadDemo = async () => {
    const { draft, profile } = demoProfile();
    await saveDraft(draft);
    await saveProfile(profile);
    setHasProfile(true);
    router.push('/uebersicht');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <VorschauBanner />
      <View style={styles.card}>
        <Text style={styles.title}>{t('Deine Kampfvorbereitung')}</Text>
        <Text style={styles.text}>{t('Gib deine Daten ein und erhalte einen Plan bis zum Kampf: Zusatztraining, Ernährung und – falls nötig – einen sicheren Weightcut.')}</Text>
        {hasProfile ? (
          <View style={styles.buttons}>
            <Button title={t('Zu meinem Plan')} onPress={() => router.push('/uebersicht')} />
            <Button title={t('Daten bearbeiten')} variant="secondary" onPress={() => router.push('/eingabe')} />
          </View>
        ) : (
          <Button title={t('Los geht\'s – Daten eingeben')} onPress={() => router.push('/eingabe')} />
        )}
        {IS_VORSCHAU ? <Button title={t('Testdaten laden')} variant="secondary" onPress={loadDemo} /> : null}
      </View>

      <Disclaimer />
    </ScrollView>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  container: {
    padding: 20,
    gap: 16,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    paddingTop: 12,
    paddingBottom: 12,
    gap: 16,
  },
  title: {
    fontSize: 40,
    lineHeight: 46,
    fontWeight: '300',
    letterSpacing: -0.5,
    color: colors.text,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.textMuted,
  },
  buttons: { gap: 10 },
}));
