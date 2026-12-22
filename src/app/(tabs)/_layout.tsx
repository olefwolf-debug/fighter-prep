import { Tabs } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/theme';

const TABS: { name: string; title: string; label?: string; icon: SymbolViewProps['name'] }[] = [
  { name: 'uebersicht', title: 'Heute', icon: { ios: 'house', android: 'home', web: 'home' } },
  { name: 'kalender', title: 'Kalender', icon: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' } },
  { name: 'ernaehrungsplan', title: 'Ernährungsplan', label: 'Essen', icon: { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' } },
  { name: 'daten', title: 'Deine Angaben', label: 'Daten', icon: { ios: 'person', android: 'person', web: 'person' } },
];

/** Leiste unten: die vier Bereiche, die man täglich braucht. */
export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleAlign: 'left',
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '700' },
        sceneStyle: { backgroundColor: colors.background },
        // Etwas höher als üblich, damit die Beschriftung gut lesbar ist und sich leicht treffen lässt.
        tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.line, height: 62 + insets.bottom, paddingTop: 4 },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarHideOnKeyboard: true,
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarLabel: t.label ?? t.title,
            tabBarIcon: ({ color, size }) => <SymbolView name={t.icon} tintColor={color} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
