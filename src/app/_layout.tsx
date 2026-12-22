import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';

import { WEIGHTCUT_AVAILABLE } from '@/config/release';
import { t } from '@/i18n';
import { LanguageProvider } from '@/i18n/provider';
import { useScheme } from '@/lib/use-scheme';
import { DISPLAY_FONT, useColors } from '@/theme';

export default function RootLayout() {
  return (
    <LanguageProvider>
      <AppStack />
    </LanguageProvider>
  );
}

function AppStack() {
  const colors = useColors();
  // Klappt das Laden nicht, geht es mit der normalen Schrift weiter.
  const [fontReady, fontError] = useFonts({ [DISPLAY_FONT]: require('@expo-google-fonts/barlow-condensed/700Bold/BarlowCondensed_700Bold.ttf') });
  const base = useScheme() === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: { ...base.colors, primary: colors.primary, background: colors.background, card: colors.background, text: colors.text, border: colors.line },
  };

  // Grundfläche hinter der App, damit beim Seitenwechsel im dunklen Modus nichts weiß aufblitzt.
  useEffect(() => {
    if (Platform.OS !== 'web') SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, [colors.background]);

  if (!fontReady && !fontError) return <View style={{ flex: 1, backgroundColor: colors.background }} />;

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
        <Stack.Screen name="index" options={{ title: 'Fighter Prep', headerShown: false }} />
        <Stack.Screen name="eingabe" options={{ title: t('Deine Daten') }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: t('Heute') }} />
        {/* Vom Kalender aus dreht sich die Seite selbst herein. */}
        <Stack.Screen
          name="trainingsplan"
          options={({ route }) => ({ title: t('Trainingsplan'), animation: (route.params as { von?: string } | undefined)?.von === 'kalender' ? 'none' : 'default' })}
        />
        <Stack.Screen name="plan-anpassen" options={{ title: t('Plan anpassen') }} />
        <Stack.Screen name="ernaehrung-anpassen" options={{ title: t('Ernährungsplan anpassen') }} />
        <Stack.Screen name="einkaufszettel" options={{ title: t('Einkaufszettel') }} />
        <Stack.Screen name="gewicht" options={{ title: t('Gewichts-Tagebuch') }} />
        <Stack.Protected guard={WEIGHTCUT_AVAILABLE}>
          <Stack.Screen name="weightcut" options={{ title: t('Weightcut-Anleitung') }} />
          <Stack.Screen name="sauna-bad" options={{ title: t('Sauna oder heißes Bad') }} />
        </Stack.Protected>
        <Stack.Screen name="datenschutz" options={{ title: t('Datenschutz') }} />
        <Stack.Screen name="einladung" options={{ title: t('Einladungscode') }} />
        <Stack.Screen name="kampf-geaendert" options={{ title: t('Kampfdatum geändert') }} />
      </Stack>
    </ThemeProvider>
  );
}
