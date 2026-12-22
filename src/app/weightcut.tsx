// Seite „Weightcut-Anleitung“: fester Text aus cut-guide.ts, erst ab 18.

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Disclaimer } from '@/components/disclaimer';
import { Button } from '@/components/form';
import { GuideCard } from '@/components/guide-sections';
import { WEIGHT_LOSS } from '@/config/weight-loss-config';
import { cutGuide } from '@/lib/nutrition/cut-guide';
import { loadProfile } from '@/lib/storage';
import { themed } from '@/theme';
import type { FighterProfile } from '@/types/profile';
import { t } from '@/i18n';

export default function CutGuideScreen() {
  const styles = useStyles();
  const [profile, setProfile] = useState<FighterProfile | null | undefined>(undefined);
  useFocusEffect(
    useCallback(() => {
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
  if (profile === null || profile.age < WEIGHT_LOSS.minAgeForWeightLoss) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{profile ? t('Diese Seite gibt es erst ab 18.') : t('Noch keine Daten gespeichert.')}</Text>
        <Button title={profile ? t('Zu „Heute“') : t('Daten eingeben')} onPress={() => profile ? router.dismissTo('/uebersicht') : router.replace('/eingabe')} />
      </View>
    );
  }
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {cutGuide(profile).map((s) => (
        <GuideCard key={s.title} {...s} />
      ))}
      <Disclaimer />
    </ScrollView>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  container: { padding: 20, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  muted: { color: colors.textMuted, textAlign: 'center' },
}));
