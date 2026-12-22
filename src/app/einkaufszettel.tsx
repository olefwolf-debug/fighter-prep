// Einkaufszettel: Mengen der Woche nach Abteilung, mit Abhaken. Reiner Code, keine KI.

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/form';
import { SharePdfButton } from '@/components/share-pdf-button';
import { localIsoDate } from '@/lib/calendar';
import { currentWeekPlan } from '@/lib/nutrition/current-week';
import { CONFLICT_NOTE, buildShoppingList, toggleCheck, type ShoppingItem } from '@/lib/nutrition/shopping-list';
import { weekTargets } from '@/lib/nutrition/week-targets';
import { shoppingListHtml } from '@/lib/share/plan-html';
import { loadNutritionPlan, loadProfile, loadShoppingChecks, loadTrainingPlan, loadWeightProgress, saveShoppingChecks, type StoredNutritionPlan } from '@/lib/storage';
import { radius, themed } from '@/theme';
import type { FighterProfile } from '@/types/profile';
import { t } from '@/i18n';

function Item({ item, checked, onToggle }: { item: ShoppingItem; checked: boolean; onToggle: () => void }) {
  const styles = useStyles();
  return (
    <Pressable onPress={onToggle} style={styles.item} accessibilityRole="checkbox" accessibilityState={{ checked }}>
      <View style={[styles.box, checked && styles.boxChecked]}>{checked ? <Text style={styles.tick}>✓</Text> : null}</View>
      <View style={styles.flex}>
        <Text style={[styles.itemName, checked && styles.done]}>
          {t(item.name)} <Text style={styles.amount}>· {item.amount}</Text>
        </Text>
        {item.hints.map((h, i) => (
          <Text key={i} style={styles.hint}>
            {h}
          </Text>
        ))}
      </View>
    </Pressable>
  );
}

export default function ShoppingListScreen() {
  const styles = useStyles();
  const [profile, setProfile] = useState<FighterProfile | null | undefined>(undefined);
  const [stored, setStored] = useState<StoredNutritionPlan | null>(null);
  const [plan, setPlan] = useState<StoredNutritionPlan['plan'] | null>(null);
  const [checked, setChecked] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([loadProfile(), loadNutritionPlan(), loadTrainingPlan()]).then(async ([p, n, t]) => {
        setProfile(p);
        setStored(n);
        if (p && n) {
          const today = localIsoDate(new Date());
          // Dieselben Mengen wie auf der Plan-Seite (ggf. an die Ziele dieser Woche angepasst).
          const targets = weekTargets(p, today, t?.plan ?? null, await loadWeightProgress(p, today));
          // Kein Ziel mehr (z. B. Kampfwoche): kein Einkaufszettel für einen Plan, der nicht mehr gilt.
          const c = targets ? currentWeekPlan(n.plan, n.week, targets.week, targets.basis.weight.currentKg) : null;
          setPlan(c && !c.wrongWeek ? c.plan : null);
          setChecked(await loadShoppingChecks(n.createdAt));
        }
      });
    }, []),
  );

  if (profile === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }
  if (!profile || !stored || !plan) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{t('Es gibt keinen aktuellen Ernährungsplan.')}</Text>
        <Button title={t('Zum Ernährungsplan')} onPress={() => router.dismissTo('/ernaehrungsplan')} />
      </View>
    );
  }

  const list = buildShoppingList(plan, profile);
  const toggle = (id: string) => {
    const next = toggleCheck(checked, id);
    setChecked(next);
    saveShoppingChecks(stored.createdAt, next);
  };
  const total = list.aisles.reduce((n, a) => n + a.items.length, 0);
  const done = list.aisles.reduce((n, a) => n + a.items.filter((i) => checked.includes(i.id)).length, 0);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.progress}>{t('{0} von {1} im Korb', done, total)}</Text>

      {list.conflicts.length > 0 ? (
        <View style={styles.warnBox}>
          <Text style={styles.boxTitle}>{t('Nicht kaufen')}</Text>
          {list.conflicts.map((c) => (
            <Text key={c.id} style={styles.warnText}>
              • {t(c.name)} ({c.conflict})
            </Text>
          ))}
          <Text style={styles.warnText}>{t('Diese Lebensmittel passen nicht mehr zu deinen Angaben. Erstelle den Ernährungsplan neu.')}</Text>
        </View>
      ) : null}

      {list.aisles.map((a) => (
        <View key={a.key} style={styles.card}>
          <Text style={styles.boxTitle}>{t(a.label)}</Text>
          {a.items.map((i) => (
            <Item key={i.id} item={i} checked={checked.includes(i.id)} onToggle={() => toggle(i.id)} />
          ))}
        </View>
      ))}

      {list.notes
        .filter((n) => n !== t(CONFLICT_NOTE))
        .map((n, i) => (
          <Text key={i} style={styles.small}>
            {n}
          </Text>
        ))}
      <SharePdfButton name={t('Einkaufszettel')} html={() => shoppingListHtml(plan, profile, stored.createdAt, checked)} />
      {done > 0 ? <Button title={t('Alle Haken entfernen')} variant="secondary" onPress={() => { setChecked([]); saveShoppingChecks(stored.createdAt, []); }} /> : null}
    </ScrollView>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  container: { padding: 20, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  muted: { fontSize: 15, color: colors.textMuted, textAlign: 'center' },
  progress: { fontSize: 14, color: colors.textMuted, textAlign: 'center' },
  card: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 20, paddingBottom: 4, gap: 2 },
  boxTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 4 },
  warnBox: { backgroundColor: colors.warnBg, borderColor: colors.warnBorder, borderWidth: 1, borderRadius: radius, padding: 14, gap: 4 },
  warnText: { fontSize: 14, color: colors.warnText, lineHeight: 20 },
  item: { flexDirection: 'row', gap: 12, paddingVertical: 8, alignItems: 'flex-start', minHeight: 44 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  boxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  tick: { color: colors.primaryText, fontSize: 14, fontWeight: '700' },
  flex: { flex: 1 },
  itemName: { fontSize: 15, color: colors.text, lineHeight: 21 },
  amount: { color: colors.textMuted },
  done: { textDecorationLine: 'line-through', color: colors.textFaint },
  hint: { fontSize: 12, color: colors.warnTitle, lineHeight: 17 },
  small: { fontSize: 12, color: colors.textFaint, textAlign: 'center' },
}));
