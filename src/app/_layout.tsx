import { Stack } from 'expo-router';

import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.header },
        headerTintColor: colors.primaryText,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Fighter Prep' }} />
      <Stack.Screen name="eingabe" options={{ title: 'Deine Daten' }} />
      <Stack.Screen name="uebersicht" options={{ title: 'Übersicht' }} />
      <Stack.Screen name="trainingsplan" options={{ title: 'Trainingsplan' }} />
      <Stack.Screen name="kalender" options={{ title: 'Kalender', animation: 'none' }} />
      <Stack.Screen name="plan-anpassen" options={{ title: 'Plan anpassen' }} />
      <Stack.Screen name="ernaehrungsplan" options={{ title: 'Ernährungsplan' }} />
      <Stack.Screen name="ernaehrung-anpassen" options={{ title: 'Ernährungsplan anpassen' }} />
      <Stack.Screen name="einkaufszettel" options={{ title: 'Einkaufszettel' }} />
      <Stack.Screen name="gewicht" options={{ title: 'Gewichts-Tagebuch' }} />
      <Stack.Screen name="weightcut" options={{ title: 'Weightcut-Anleitung' }} />
      <Stack.Screen name="sauna-bad" options={{ title: 'Sauna oder heißes Bad' }} />
      <Stack.Screen name="kampf-geaendert" options={{ title: 'Kampfdatum geändert' }} />
    </Stack>
  );
}
