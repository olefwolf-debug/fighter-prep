import { Tabs, router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/theme';
import { msg, t } from '@/i18n';

const TABS: { name: string; title: string; label?: string; icon: SymbolViewProps['name'] }[] = [
  { name: 'uebersicht', title: msg('Heute'), icon: { ios: 'house', android: 'home', web: 'home' } },
  { name: 'kalender', title: msg('Kalender'), icon: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' } },
  { name: 'ernaehrungsplan', title: msg('Ernährungsplan'), label: msg('Essen'), icon: { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' } },
  { name: 'daten', title: msg('Deine Angaben'), label: msg('Daten'), icon: { ios: 'person', android: 'person', web: 'person' } },
];

/** Pfeil oben links: zurück zur Startseite, von jedem Bereich aus. */
function HomeButton({ color }: { color: string }) {
  return (
    <Pressable
      role="button"
      aria-label={t('Zurück zur Startseite')}
      hitSlop={8}
      style={({ pressed }) => [styles.home, pressed && styles.pressed]}
      onPress={() => router.dismissTo('/')}
    >
      <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} tintColor={color} size={24} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  home: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: 6 },
  pressed: { opacity: 0.6 },
});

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
        headerLeft: () => <HomeButton color={colors.text} />,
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
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.title),
            tabBarLabel: t(tab.label ?? tab.title),
            tabBarIcon: ({ color, size }) => <SymbolView name={tab.icon} tintColor={color} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
