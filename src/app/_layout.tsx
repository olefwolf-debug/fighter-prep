import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useScheme } from '@/lib/use-scheme';
import { useColors } from '@/theme';

export default function RootLayout() {
  const colors = useColors();
  const base = useScheme() === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: { ...base.colors, primary: colors.primary, background: colors.background, card: colors.background, text: colors.text, border: colors.line },
  };

  // Grundfläche hinter der App, damit beim Seitenwechsel im dunklen Modus nichts weiß aufblitzt.
  useEffect(() => {
    if (Platform.OS !== 'web') SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, [colors.background]);

  return (
    <ThemeProvider value={theme}>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Fighter Prep' }} />
        <Stack.Screen name="eingabe" options={{ title: 'Deine Daten' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Heute' }} />
        {/* Vom Kalender aus dreht sich die Seite selbst herein. */}
        <Stack.Screen
          name="trainingsplan"
          options={({ route }) => ({ title: 'Trainingsplan', animation: (route.params as { von?: string } | undefined)?.von === 'kalender' ? 'none' : 'default' })}
        />
        <Stack.Screen name="plan-anpassen" options={{ title: 'Plan anpassen' }} />
        <Stack.Screen name="ernaehrung-anpassen" options={{ title: 'Ernährungsplan anpassen' }} />
        <Stack.Screen name="einkaufszettel" options={{ title: 'Einkaufszettel' }} />
        <Stack.Screen name="gewicht" options={{ title: 'Gewichts-Tagebuch' }} />
        <Stack.Screen name="weightcut" options={{ title: 'Weightcut-Anleitung' }} />
        <Stack.Screen name="sauna-bad" options={{ title: 'Sauna oder heißes Bad' }} />
        <Stack.Screen name="kampf-geaendert" options={{ title: 'Kampfdatum geändert' }} />
      </Stack>
    </ThemeProvider>
  );
}
