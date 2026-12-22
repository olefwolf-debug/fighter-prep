// Bildschirm „Ernährungsplan“: Wochenplan mit Mahlzeiten je Tag, Ziele vs. Plan, Einkaufszettel, Anpassen.
// Die Nährwerte rechnet immer der Code (Lebensmittel-Liste), nie die KI.

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Disclaimer } from '@/components/disclaimer';
import { FightDayCard, FightWeekGate } from '@/components/fight-week';
import { Button, Chip } from '@/components/form';
import { VorschauBanner } from '@/components/vorschau-banner';
import { FOOD_BY_ID } from '@/data/foods';
import { requestNutritionPlan } from '@/lib/api';
import { localIsoDate } from '@/lib/calendar';
import { currentWeekPlan } from '@/lib/nutrition/current-week';
import { fightWeek } from '@/lib/nutrition/fight-week';
import { DAY_TYPE_LABEL } from '@/lib/nutrition/day-targets';
import { dietHints } from '@/lib/nutrition/diet-hints';
import type { WeighInInput } from '@/lib/nutrition/refuel';
import type { NutritionMeal } from '@/lib/nutrition/plan-schema';
import { isQuickCarbs, microShortfalls, dayTotals as sumDay, mealTotals } from '@/lib/nutrition/validate-plan';
import { weekTargets } from '@/lib/nutrition/week-targets';
import { isNutritionOutdated } from '@/lib/plan-store';
import { loadNutritionPlan, loadProfile, loadTrainingPlan, loadWeighIn, loadWeightProgress, saveCutHealth, saveNutritionPlan, saveWeighIn, type StoredNutritionPlan, type StoredTrainingPlan } from '@/lib/storage';
import type { WeightProgress } from '@/lib/weight/progress';
import { radius, themed, useColors } from '@/theme';
import { WEEKDAYS, type FighterProfile, type Weekday } from '@/types/profile';

const r = (n: number) => Math.round(n);
const todayWeekday = (): Weekday => (['so', 'mo', 'di', 'mi', 'do', 'fr', 'sa'] as const)[new Date().getDay()];

function Meal({ meal }: { meal: NutritionMeal }) {
  const styles = useStyles();
  const t = mealTotals(meal);
  return (
    <View style={styles.card}>
      <View style={styles.mealHead}>
        <Text style={styles.mealName}>{meal.name}</Text>
        <Text style={styles.mealTime}>{meal.zeitpunkt}</Text>
      </View>
      <Text style={styles.dish}>{meal.gericht}</Text>
      {meal.zutaten.map((z, i) => (
        <Text key={i} style={styles.ingredient}>
          {z.gramm} g {FOOD_BY_ID.get(z.food_id)?.name ?? z.food_id}
        </Text>
      ))}
      <Text style={styles.prep}>{meal.zubereitung}</Text>
      {isQuickCarbs(meal) ? (
        <Text style={styles.prep}>
          Schneller Zucker, kein Muss. Probier es im Training aus, nicht erst am Kampftag. Wirst du davon zittrig oder flau, iss ihn erst 5–10 Minuten
          vorher, nimm weniger oder lass ihn weg. Bei Diabetes frag vorher deine Ärztin oder deinen Arzt.
        </Text>
      ) : null}
      <Text style={styles.macros}>
        {r(t.kcal)} kcal · Eiweiß {r(t.protein)} g · KH {r(t.kh)} g · Fett {r(t.fett)} g
      </Text>
    </View>
  );
}

export default function NutritionPlanScreen() {
  const styles = useStyles();
  const colors = useColors();
  const [profile, setProfile] = useState<FighterProfile | null | undefined>(undefined);
  const [stored, setStored] = useState<StoredNutritionPlan | null>(null);
  const [training, setTraining] = useState<StoredTrainingPlan | null>(null);
  const [progress, setProgress] = useState<WeightProgress | null>(null);
  const [weighIn, setWeighIn] = useState<WeighInInput>({ time: null, kg: null });
  const [day, setDay] = useState<Weekday>(todayWeekday());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  useFocusEffect(
    useCallback(() => {
      Promise.all([loadProfile(), loadNutritionPlan(), loadTrainingPlan()]).then(async ([p, n, t]) => {
        setProgress(await loadWeightProgress(p, localIsoDate(new Date())));
        if (p) setWeighIn(await loadWeighIn(p));
        setProfile(p);
        setStored(n);
        setTraining(t);
      });
    }, []),
  );

  const create = async (p: FighterProfile) => {
    setLoading(true);
    setError(null);
    try {
      const result = await requestNutritionPlan(p, { trainingPlan: training?.plan ?? null, progress });
      // Erst nach Erfolg speichern – bei einem Fehler bleibt der bisherige Plan erhalten.
      const next: StoredNutritionPlan = { ...result, profile: p, createdAt: new Date().toISOString(), version: (stored?.version ?? 0) + 1 };
      await saveNutritionPlan(next);
      setStored(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unbekannter Fehler.');
    } finally {
      setLoading(false);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  };

  if (profile === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }
  if (profile === null) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Noch keine Daten gespeichert.</Text>
        <Button title="Daten eingeben" onPress={() => router.replace('/eingabe')} />
      </View>
    );
  }
  if (!profile.nutrition.wanted) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Du hast keinen Ernährungsplan gewählt. Das kannst du unter „Meine Daten bearbeiten“ ändern.</Text>
        <Button title="Meine Daten bearbeiten" onPress={() => router.push({ pathname: '/eingabe', params: { bearbeiten: '1' } })} />
      </View>
    );
  }

  const todayIso = localIsoDate(new Date());
  const targets = weekTargets(profile, todayIso, training?.plan ?? null, progress);
  const outdated = isNutritionOutdated(stored, profile);
  const current = stored && targets && !outdated ? currentWeekPlan(stored.plan, stored.week, targets.week, targets.basis.weight.currentKg) : null;
  // Ohne gültige Ziele (z. B. Kampfwoche, Ziel nicht sicher erreichbar) den alten Plan nicht mehr zeigen.
  const wrongWeek = targets !== null && stored !== null && stored.week.fightWeek?.weighIn !== targets.week.fightWeek?.weighIn;
  const shown = targets && !wrongWeek && !current?.wrongWeek ? (current?.plan ?? stored?.plan ?? null) : null;
  const week = targets?.week ?? null;
  const fight = fightWeek(profile, todayIso, training?.plan ?? null, progress, weighIn);
  // In der Kampfwoche nur die Tage bis zum Wiegen, der Reihe nach.
  const shownDay = week && !week.days.some((d) => d.day === day) ? week.days[0].day : day;
  const dayPlan = shown?.tage.find((t) => t.tag === shownDay);
  const dayTarget = week?.days.find((d) => d.day === shownDay);
  const dayTotals = current?.totals[shownDay] ?? (dayPlan ? sumDay(dayPlan.mahlzeiten) : null);
  const needsNew = outdated || wrongWeek || current?.needsNew === true;
  const minor = profile.age < 18;

  return (
    <ScrollView ref={scrollRef} contentContainerStyle={styles.container}>
      <VorschauBanner />
      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {fight.kind !== 'keine' ? (
        <FightWeekGate
          state={fight}
          weighIn={weighIn}
          onWeighIn={(next) => {
            setWeighIn(next);
            saveWeighIn(profile, next);
          }}
          onHealth={async (ok) => {
            await saveCutHealth(profile, ok);
            setProgress((p) => (p ? { ...p, cutHealthOk: ok } : p));
          }}
        />
      ) : !targets ? (
        <View style={styles.warnBox}>
          <Text style={styles.boxTitle}>Kein Ernährungsplan möglich</Text>
          <Text style={styles.warnText}>
            Mit deinen Angaben kann die App keinen sicheren Ernährungsplan berechnen. Die Gründe und Vorschläge stehen in der Übersicht.
          </Text>
          <Button title="Zur Übersicht" variant="secondary" onPress={() => router.push('/uebersicht')} />
        </View>
      ) : null}

      {minor ? (
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Unter 18 plant die App nur zum Gewicht halten: Wachstum hat Vorrang. Iss genug, vor allem an Trainingstagen.
          </Text>
        </View>
      ) : null}

      {shown && !week?.fightWeek && microShortfalls(shown, profile).length > 0 ? (
        <View style={styles.warnBox}>
          <Text style={styles.boxTitle}>Calcium/Eisen knapp</Text>
          <Text style={styles.warnText}>
            {microShortfalls(shown, profile).join(' ')} Lass den Plan über „Anpassen“ neu erstellen oder klär das mit einer
            Ernährungsfachkraft.
          </Text>
        </View>
      ) : null}

      {dietHints(profile).map((h) => (
        <View key={h} style={styles.infoBox}>
          <Text style={styles.infoText}>{h}</Text>
        </View>
      ))}

      {loading ? (
        <View style={styles.infoBox}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.infoText}>
            Dein Ernährungsplan wird erstellt und vom Code nachgerechnet. Das kann 2–3 Minuten dauern – bitte die App offen lassen.
          </Text>
        </View>
      ) : null}

      {!stored && !loading && targets ? (
        <View style={styles.infoBox}>
          <Text style={styles.title}>Dein Ernährungsplan</Text>
          <Text style={styles.infoText}>
            Die App berechnet für jeden Wochentag, wie viel Energie, Eiweiß, Kohlenhydrate und Fett du brauchst – mit deinem Training.
            Die KI stellt daraus Mahlzeiten zusammen, nur aus Lebensmitteln, die zu deinen Angaben passen. Der Code rechnet jede Menge nach.
          </Text>
        </View>
      ) : null}

      {needsNew && stored && targets && !loading ? (
        <View style={styles.warnBox}>
          <Text style={styles.boxTitle}>Neu erstellen</Text>
          <Text style={styles.warnText}>
            {wrongWeek
              ? week?.fightWeek
                ? 'Die Kampfwoche hat begonnen. Dafür brauchst du einen eigenen Ernährungsplan bis zum Wiegen.'
                : 'Dein letzter Plan war für die Kampfwoche. Erstelle einen neuen für die normale Woche.'
              : outdated
              ? 'Deine Angaben haben sich seit der Erstellung geändert. Erstelle den Ernährungsplan neu – dein Trainingsplan bleibt, wie er ist.'
              : 'Deine Ziele für diese Woche haben sich stark geändert. Erstelle den Ernährungsplan neu, damit die Mengen passen.'}
          </Text>
        </View>
      ) : null}

      {current?.adjusted && !needsNew ? (
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>Deine Ziele haben sich diese Woche geändert. Die Mengen sind schon angepasst.</Text>
        </View>
      ) : null}

      {targets ? (
        <Button
          title={loading ? 'Wird erstellt …' : stored ? 'Ernährungsplan neu erstellen' : 'Ernährungsplan erstellen'}
          variant={stored && !needsNew ? 'secondary' : 'primary'}
          onPress={() => {
            if (!loading) create(profile);
          }}
          disabled={loading}
        />
      ) : null}

      {shown && week ? (
        <>
          <View style={styles.row}>
            {profile.nutrition.shoppingList ? (
              <View style={styles.flex}>
                <Button title="Einkaufszettel" variant="secondary" onPress={() => router.push('/einkaufszettel')} />
              </View>
            ) : null}
            {!needsNew && !loading ? (
              <View style={styles.flex}>
                <Button title="Anpassen" variant="secondary" onPress={() => router.push('/ernaehrung-anpassen')} />
              </View>
            ) : null}
          </View>

          <View style={styles.days}>
            {(week.fightWeek ? week.days.map((d) => WEEKDAYS.find((w) => w.value === d.day)!) : WEEKDAYS).map((w) => (
              <Chip key={w.value} label={w.label} active={shownDay === w.value} onPress={() => setDay(w.value)} compact />
            ))}
          </View>

          {dayTarget && dayTotals ? (
            <View style={styles.card}>
              <Text style={styles.boxTitle}>{DAY_TYPE_LABEL[dayTarget.type]}</Text>
              <Text style={styles.targetLine}>
                Ziel: {dayTarget.targets.kcal} kcal · Eiweiß {dayTarget.targets.proteinG} g · KH {dayTarget.targets.carbsG} g · Fett {dayTarget.targets.fatG} g
              </Text>
              <Text style={styles.targetLine}>
                Plan: {r(dayTotals.kcal)} kcal · Eiweiß {r(dayTotals.protein)} g · KH {r(dayTotals.kh)} g · Fett {r(dayTotals.fett)} g
              </Text>
            </View>
          ) : null}

          {dayTarget?.fight && dayPlan ? <FightDayCard fight={dayTarget.fight} meals={dayPlan.mahlzeiten} /> : null}

          {dayPlan?.mahlzeiten.map((m, i) => <Meal key={`${shownDay}-${i}`} meal={m} />)}

          {(shown.wuensche_umgesetzt.length > 0 || shown.wuensche_nicht_umgesetzt.length > 0) ? (
            <View style={styles.card}>
              <Text style={styles.boxTitle}>Deine Wünsche</Text>
              {shown.wuensche_umgesetzt.map((t, i) => (
                <Text key={`d${i}`} style={styles.tip}>
                  ✓ {t}
                </Text>
              ))}
              {shown.wuensche_nicht_umgesetzt.map((t, i) => (
                <Text key={`n${i}`} style={styles.tip}>
                  ✗ {t}
                </Text>
              ))}
            </View>
          ) : null}

          {shown.tipps.length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.boxTitle}>Tipps</Text>
              {shown.tipps.map((t, i) => (
                <Text key={i} style={styles.tip}>
                  • {t}
                </Text>
              ))}
            </View>
          ) : null}

          {stored ? (
            <Text style={styles.small}>
              Erstellt am {new Date(stored.createdAt).toLocaleDateString('de-DE')} · Mahlzeiten von einer KI, Nährwerte vom Code nachgerechnet
              (USDA-Nährwertdatenbank). Bei Erkrankungen oder Essstörungen bitte ärztlich oder ernährungsfachlich beraten lassen.
            </Text>
          ) : null}
        </>
      ) : null}

      <Disclaimer />
    </ScrollView>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  container: { padding: 20, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  muted: { fontSize: 15, color: colors.textMuted, textAlign: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  card: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 20, paddingBottom: 4, gap: 4 },
  infoBox: { backgroundColor: colors.cardInset, borderRadius: radius, padding: 16, gap: 10 },
  infoText: { fontSize: 15, color: colors.textMuted, lineHeight: 21 },
  warnBox: { backgroundColor: colors.warnBg, borderColor: colors.warnBorder, borderWidth: 1, borderRadius: radius, padding: 14, gap: 6 },
  warnText: { fontSize: 14, color: colors.warnText, lineHeight: 20 },
  errorBox: { backgroundColor: colors.errorBg, borderColor: colors.error, borderWidth: 1, borderRadius: radius, padding: 14 },
  errorText: { fontSize: 14, color: colors.error, lineHeight: 20 },
  boxTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  tip: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  small: { fontSize: 12, color: colors.textFaint, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  targetLine: { fontSize: 14, color: colors.textMuted, lineHeight: 19 },
  mealHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  mealName: { fontSize: 16, fontWeight: '700', color: colors.text },
  mealTime: { fontSize: 14, color: colors.textFaint, flexShrink: 1, textAlign: 'right' },
  dish: { fontSize: 15, color: colors.text, marginBottom: 4 },
  ingredient: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  prep: { fontSize: 14, color: colors.textMuted, fontStyle: 'italic', marginTop: 6, lineHeight: 19 },
  macros: { fontSize: 12, color: colors.textFaint, marginTop: 6 },
}));
