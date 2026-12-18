import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Disclaimer } from '@/components/disclaimer';
import { Button } from '@/components/form';
import { loadProfile } from '@/lib/storage';
import { colors, radius } from '@/theme';

export default function StartScreen() {
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    loadProfile().then((p) => setHasProfile(p !== null));
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Deine Kampfvorbereitung</Text>
        <Text style={styles.text}>
          Gib deine Daten ein und erhalte einen Plan bis zum Kampf: Zusatztraining, Ernährung und –
          falls nötig – einen sicheren Weightcut.
        </Text>
        {hasProfile ? (
          <View style={styles.buttons}>
            <Button title="Zu meiner Übersicht" onPress={() => router.push('/uebersicht')} />
            <Button title="Daten bearbeiten" variant="secondary" onPress={() => router.push('/eingabe')} />
          </View>
        ) : (
          <Button title="Los geht's – Daten eingeben" onPress={() => router.push('/eingabe')} />
        )}
      </View>

      <Disclaimer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 16,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius,
    padding: 20,
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.textMuted,
  },
  buttons: { gap: 10 },
});
