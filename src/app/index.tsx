import { router, useFocusEffect, useIsFocused, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Disclaimer, DisclaimerLine } from '@/components/disclaimer';
import { FightPoster } from '@/components/fight-poster';
import { Button } from '@/components/form';
import { VorschauBanner } from '@/components/vorschau-banner';
import { localIsoDate } from '@/lib/calendar';
import { IS_VORSCHAU, demoProfile } from '@/lib/demo';
import { buildShoppingList } from '@/lib/nutrition/shopping-list';
import { shownNutrition } from '@/lib/nutrition/shown-plan';
import { addDays } from '@/lib/plan-calendar';
import { nextTraining, startClock, type NextTraining } from '@/lib/start-clock';
import {
  loadNutritionPlan,
  loadProfile,
  loadShoppingChecks,
  loadTrainingPlan,
  loadWeightDiary,
  loadWeightProgress,
  saveDraft,
  saveProfile,
  type StoredTrainingPlan,
} from '@/lib/storage';
import { weekdayOf } from '@/lib/training/phases';
import { useNow } from '@/lib/use-now';
import { themed, useColors } from '@/theme';
import { WEEKDAYS, isKnownSport, type FighterProfile } from '@/types/profile';
import { num, t } from '@/i18n';

type Icon = SymbolViewProps['name'];
const ICONS = {
  training: { ios: 'dumbbell', android: 'fitness_center', web: 'fitness_center' },
  food: { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' },
  calendar: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
  weight: { ios: 'scalemass', android: 'monitor_weight', web: 'monitor_weight' },
  shopping: { ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' },
  fight: { ios: 'flag', android: 'flag', web: 'flag' },
  next: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
} satisfies Record<string, Icon>;

interface StartData {
  profile: FighterProfile | null;
  training: StoredTrainingPlan | null;
  weightKg: number | null;
  /** Noch nicht abgehakte Lebensmittel; null = kein gültiger Einkaufszettel. */
  shoppingOpen: number | null;
}

async function loadStart(): Promise<StartData> {
  const [profile, training, nutrition] = await Promise.all([loadProfile(), loadTrainingPlan(), loadNutritionPlan()]);
  if (!profile) return { profile: null, training: null, weightKg: null, shoppingOpen: null };
  const adult = profile.age >= 18;
  let shoppingOpen: number | null = null;
  if (isKnownSport(profile.sport) && profile.nutrition.wanted && profile.nutrition.shoppingList && nutrition) {
    const today = localIsoDate(new Date());
    const food = shownNutrition(profile, today, nutrition, training, await loadWeightProgress(profile, today));
    if (food.shown && !food.needsNew) {
      const checked = await loadShoppingChecks(nutrition.createdAt);
      shoppingOpen = buildShoppingList(food.shown, profile).aisles.flatMap((a) => a.items).filter((i) => !checked.includes(i.id)).length;
    }
  }
  // Das Tagebuch gibt es erst ab 18.
  const weightKg = adult ? ((await loadWeightDiary()).entries.at(-1)?.kg ?? profile.currentWeightKg) : null;
  return { profile, training, weightKg, shoppingOpen };
}

function Row({ icon, title, right, onPress, first }: { icon: Icon; title: string; right?: string; onPress?: () => void; first?: boolean }) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <Pressable
      role={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, !first && styles.rowLine, pressed && styles.pressed]}
    >
      <SymbolView name={icon} tintColor={colors.primary} size={24} />
      <Text style={[styles.rowTitle, onPress && styles.rowStrong]}>{title}</Text>
      {right ? <Text style={styles.rowRight}>{right}</Text> : null}
      {onPress ? <SymbolView name={ICONS.next} tintColor={colors.textMuted} size={20} /> : null}
    </Pressable>
  );
}

function MainButton({ title, onPress }: { title: string; onPress: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <Pressable role="button" onPress={onPress} style={({ pressed }) => [styles.main, pressed && styles.mainPressed]}>
      <Text style={styles.mainText}>{title}</Text>
      <SymbolView name={ICONS.next} tintColor={colors.primaryText} size={24} />
    </Pressable>
  );
}

/** „18:30“ (heute), „Morgen, 18:30“, „Fr, 18:00“ */
function whenText(next: NextTraining, now: Date): string {
  const today = localIsoDate(now);
  if (next.iso === today) return next.time ?? t('Heute');
  const day = next.iso === addDays(today, 1) ? t('Morgen') : t(WEEKDAYS.find((d) => d.value === weekdayOf(next.iso))!.label);
  return next.time ? `${day}, ${next.time}` : day;
}

export default function StartScreen() {
  const styles = useStyles();
  const focused = useIsFocused();
  const now = useNow();
  const [data, setData] = useState<StartData | null>(null);

  // Bei jedem Zurückkommen neu nachsehen: Vielleicht wurden gerade erst Daten eingegeben.
  useFocusEffect(
    useCallback(() => {
      loadStart().then(setData);
    }, []),
  );

  const loadDemo = async () => {
    const { draft, profile } = demoProfile();
    await saveDraft(draft);
    await saveProfile(profile);
    router.push('/uebersicht');
  };

  const profile = data?.profile ?? null;
  const clock = data ? startClock(profile, data.training, now) : null;
  const next = clock?.kind === 'kampf' && profile ? nextTraining(profile, data!.training, now) : null;
  const noDate = clock?.kind === 'training';

  const rows: { icon: Icon; title: string; right?: string; to?: Href }[] = [];
  if (clock?.kind === 'leer') {
    rows.push(
      { icon: ICONS.training, title: t('Training passend zu deinem Sport') },
      { icon: ICONS.food, title: t('Essen mit Einkaufszettel') },
      { icon: ICONS.calendar, title: t('Kalender bis zum Kampf') },
    );
  } else if (clock) {
    if (noDate) rows.push({ icon: ICONS.fight, title: t('Kampfdatum eintragen'), to: '/kampf-geaendert' });
    if (next) rows.push({ icon: ICONS.training, title: t(next.title), right: whenText(next, now), to: '/kalender' });
    if (data!.weightKg !== null) rows.push({ icon: ICONS.weight, title: t('Gewicht'), right: t('{0} kg', num(data!.weightKg)), to: '/gewicht' });
    if (data!.shoppingOpen !== null) rows.push({ icon: ICONS.shopping, title: t('Einkaufszettel'), right: t('{0} offen', data!.shoppingOpen), to: '/einkaufszettel' });
    else if (profile!.nutrition.wanted) rows.push({ icon: ICONS.food, title: t('Essen'), to: '/ernaehrungsplan' });
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      {focused ? <StatusBar style="light" /> : null}
      <FightPoster clock={clock} profile={profile} />
      {clock ? (
        <View style={styles.body}>
          <VorschauBanner />
          {clock.kind === 'leer' ? (
            <MainButton title={t('Daten eingeben')} onPress={() => router.push('/eingabe')} />
          ) : clock.kind === 'vorbei' ? (
            <>
              <MainButton title={t('Nächsten Kampf eintragen')} onPress={() => router.push('/kampf-geaendert')} />
              <Button title={t('Zu meinem Plan')} variant="secondary" onPress={() => router.push('/uebersicht')} />
            </>
          ) : (
            <MainButton title={t('Zu meinem Plan')} onPress={() => router.push('/uebersicht')} />
          )}
          {IS_VORSCHAU ? <Button title={t('Testdaten laden')} variant="secondary" onPress={loadDemo} /> : null}
          <View>
            {rows.map((r, i) => (
              <Row key={r.title} first={i === 0} icon={r.icon} title={r.title} right={r.right} onPress={r.to ? () => router.push(r.to!) : undefined} />
            ))}
          </View>
          {/* Vor der ersten Eingabe immer der ganze Hinweis, danach eine Zeile zum Aufklappen. */}
          {clock.kind === 'leer' ? <Disclaimer /> : <DisclaimerLine />}
        </View>
      ) : null}
    </ScrollView>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  screen: { paddingBottom: 32 },
  body: { padding: 20, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center' },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: colors.primary,
    borderRadius: 14,
    minHeight: 60,
    paddingVertical: 14,
    paddingHorizontal: 18,
  },
  mainPressed: { opacity: 0.85 },
  mainText: { flexShrink: 1, fontSize: 18, fontWeight: '700', color: colors.primaryText },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingVertical: 12 },
  rowLine: { borderTopWidth: 1, borderTopColor: colors.line },
  pressed: { opacity: 0.6 },
  rowTitle: { flex: 1, fontSize: 16, lineHeight: 22, color: colors.text },
  rowStrong: { fontWeight: '600' },
  rowRight: { fontSize: 15, color: colors.textMuted },
}));
