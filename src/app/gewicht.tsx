// Bildschirm „Gewichts-Tagebuch“: morgens wiegen, eintragen, mit dem Plan vergleichen.
// Die Kalorien passt der Code an (src/lib/weight/diary.ts), nie die KI.

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { Disclaimer } from '@/components/disclaimer';
import { Button, ChoiceChips, Section, TextField } from '@/components/form';
import { VorschauBanner } from '@/components/vorschau-banner';
import { WeightChart } from '@/components/weight-chart';
import { DIARY } from '@/config/diary-config';
import { WEIGHT_LOSS } from '@/config/weight-loss-config';
import { localIsoDate } from '@/lib/calendar';
import { formatGermanDate, parseNumber } from '@/lib/profile-validation';
import { loadProfile, loadWeightDiary, saveWeightDiary } from '@/lib/storage';
import { addEntry, applyReview, looksWrong, removeEntry, validKg, type Review, type ReviewStatus, type WeightDiary, type WeightEntry } from '@/lib/weight/diary';
import { addDays, daysBetween, plannedCurve, startBasis } from '@/lib/weight/progress';
import { radius, themed } from '@/theme';
import type { FighterProfile } from '@/types/profile';

const kg1 = (n: number) => `${n.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`;

const TITLE: Record<ReviewStatus, string> = {
  'zu-wenig-daten': 'Noch zu wenige Einträge',
  'im-plan': '✓ Im Plan',
  'ueber-plan': 'Etwas über dem Plan',
  'zu-langsam': '⚠ Langsamer als geplant',
  'zu-schnell': '⚠ Zu schnell',
  'nicht-erreichbar': '⚠ Ziel nicht mehr sicher erreichbar',
  'ziel-erreicht': '✓ Ziel erreicht',
  halten: 'Gewicht halten',
  kampfwoche: 'Kampfwoche',
};
const WARN: ReviewStatus[] = ['zu-langsam', 'zu-schnell', 'nicht-erreichbar'];

const DAY_OPTIONS = [
  { value: '0', label: 'Heute' },
  { value: '1', label: 'Gestern' },
  { value: '2', label: 'Vorgestern' },
];

type Ask = { kind: 'typo'; entry: WeightEntry } | { kind: 'delete'; entry: WeightEntry } | null;

export default function WeightScreen() {
  const styles = useStyles();
  const [profile, setProfile] = useState<FighterProfile | null | undefined>(undefined);
  const [diary, setDiary] = useState<WeightDiary | null>(null);
  const [result, setResult] = useState<Review | null>(null);
  const [text, setText] = useState('');
  const [back, setBack] = useState('0');
  const [error, setError] = useState<string | undefined>();
  const [ask, setAsk] = useState<Ask>(null);
  const [showAll, setShowAll] = useState(false);

  /** Auswerten, eine nötige Anpassung übernehmen und speichern. */
  const update = async (d: WeightDiary, p: FighterProfile) => {
    const r = applyReview(d, p, localIsoDate(new Date()));
    await saveWeightDiary(r.diary);
    setDiary(r.diary);
    setResult(r.review);
  };

  useFocusEffect(
    useCallback(() => {
      Promise.all([loadProfile(), loadWeightDiary()]).then(async ([p, d]) => {
        if (p && p.age >= WEIGHT_LOSS.minAgeForWeightLoss) await update(d, p);
        setProfile(p);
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
  if (profile === null) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Noch keine Daten gespeichert.</Text>
        <Button title="Daten eingeben" onPress={() => router.replace('/eingabe')} />
      </View>
    );
  }
  if (profile.age < WEIGHT_LOSS.minAgeForWeightLoss || !diary) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Das Gewichts-Tagebuch gibt es erst ab 18. Bis dahin hat Wachstum Vorrang.</Text>
        <Button title="Zur Übersicht" onPress={() => router.replace('/uebersicht')} />
      </View>
    );
  }

  const today = localIsoDate(new Date());

  const store = async (entry: WeightEntry) => {
    setAsk(null);
    setText('');
    setBack('0');
    await update(addEntry(diary, entry), profile);
  };
  const submit = () => {
    const n = parseNumber(text);
    if (!validKg(n)) {
      setError(`Bitte gib ein Gewicht zwischen ${DIARY.minKg} und ${DIARY.maxKg} kg ein, z. B. 78,4.`);
      return;
    }
    setError(undefined);
    const entry = { date: addDays(today, -Number(back)), kg: Math.round(n * 10) / 10 };
    if (looksWrong(diary, profile, entry)) setAsk({ kind: 'typo', entry });
    else store(entry);
  };

  const start = diary.start;
  const basis = start ? startBasis(profile, { startIso: start.iso, startKg: start.kg }) : null;
  const curve = basis?.targets ? plannedCurve(profile, basis) : null;
  const from = addDays(today, -27);
  const first = diary.entries[0]?.date ?? today;
  const chartFrom = first > from ? first : from;
  const list = [...diary.entries].reverse();
  // Angehobene Tage bremsen das Abnehmen – dann reicht die Diät allein evtl. nicht ganz bis zum Ziel.
  const gap = curve ? curve.realisticEndKg - curve.dietEndKg : 0;

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <VorschauBanner />
      <Section title="Gewicht eintragen" hint="Am besten jeden Morgen: nach der Toilette, vor dem Frühstück, ohne Kleidung.">
        <ChoiceChips label="Tag" options={DAY_OPTIONS} value={back} onChange={setBack} />
        <TextField label="Gewicht" value={text} onChangeText={setText} suffix="kg" inputMode="decimal" placeholder="z. B. 78,4" maxLength={6} error={error} />
        <Button title="Speichern" onPress={submit} />
      </Section>

      {result && diary.entries.length > 0 ? (
        <View style={[styles.box, WARN.includes(result.status) ? styles.warn : null]}>
          <Text style={styles.boxTitle}>{TITLE[result.status]}</Text>
          <Text style={styles.boxText}>{result.text}</Text>
          {diary.adjustKcal !== 0 ? (
            <Text style={styles.boxText}>
              {diary.adjustKcal < 0
                ? `Anpassung insgesamt: bis zu ${-diary.adjustKcal} kcal weniger pro Tag, nie unter deine sichere Untergrenze.`
                : `Anpassung insgesamt: ${diary.adjustKcal} kcal mehr pro Tag.`}
            </Text>
          ) : null}
        </View>
      ) : null}

      {diary.entries.length > 0 ? (
        <Section title="Verlauf">
          <View style={styles.numbers}>
            <View style={styles.number}>
              <Text style={styles.small}>Schnitt der letzten 7 Tage</Text>
              <Text style={styles.big}>{result?.avgKg != null ? kg1(result.avgKg) : '–'}</Text>
            </View>
            {result?.plannedKg != null ? (
              <View style={styles.number}>
                <Text style={styles.small}>Heute geplant</Text>
                <Text style={styles.big}>{kg1(result.plannedKg)}</Text>
              </View>
            ) : null}
          </View>
          <WeightChart
            from={chartFrom}
            to={addDays(today, 7)}
            entries={diary.entries}
            planned={curve && start ? (iso) => (iso >= start.iso ? curve.at(daysBetween(start.iso, iso)) : null) : null}
          />
          <Text style={styles.small}>
            Einzelne Tage schwanken durch Wasser, Salz und Essen oft um 1 kg oder mehr. Deshalb zählt der Schnitt der Woche.
          </Text>
          {profile.sex === 'female' ? (
            <Text style={styles.small}>Vor der Periode kann dein Gewicht durch Wasser steigen, auch wenn du Fett abnimmst.</Text>
          ) : null}
          {gap > 0.3 ? (
            <Text style={styles.small}>
              An manchen Tagen plant die App mehr Essen ein, damit dein Körper genug Energie hat. Dadurch landest du am Ende der Diät eher bei{' '}
              {kg1(curve!.realisticEndKg)} statt {kg1(curve!.dietEndKg)}.
            </Text>
          ) : null}
        </Section>
      ) : null}

      {list.length > 0 ? (
        <Section title="Einträge">
          {(showAll ? list : list.slice(0, 7)).map((e) => (
            <View key={e.date} style={styles.entry}>
              <Text style={styles.entryDate}>{formatGermanDate(e.date)}</Text>
              <Text style={styles.entryKg}>{kg1(e.kg)}</Text>
              <Pressable
                onPress={() => setAsk({ kind: 'delete', entry: e })}
                role="button"
                aria-label={`Eintrag vom ${formatGermanDate(e.date)} löschen`}
                style={styles.delete}
              >
                <Text style={styles.deleteText}>Löschen</Text>
              </Pressable>
            </View>
          ))}
          {list.length > 7 ? (
            <Button title={showAll ? 'Weniger anzeigen' : `Alle ${list.length} anzeigen`} variant="secondary" onPress={() => setShowAll(!showAll)} />
          ) : null}
        </Section>
      ) : null}

      <Text style={styles.note}>
        Belastet dich das tägliche Wiegen oder denkst du ständig ans Essen? Dann lass das Tagebuch weg und sprich mit einer Ärztin oder einem Arzt.
      </Text>
      <Disclaimer />

      <ConfirmDialog
        visible={ask !== null}
        title={ask?.kind === 'delete' ? 'Eintrag löschen?' : 'Stimmt das Gewicht?'}
        message={
          ask?.kind === 'delete'
            ? `${formatGermanDate(ask.entry.date)}: ${kg1(ask.entry.kg)}`
            : ask
              ? `${kg1(ask.entry.kg)} weicht stark von deinen bisherigen Werten ab. Ist das richtig?`
              : ''
        }
        confirmLabel={ask?.kind === 'delete' ? 'Löschen' : 'Ja, stimmt'}
        danger={ask?.kind === 'delete'}
        onCancel={() => setAsk(null)}
        onConfirm={() => {
          if (!ask) return;
          if (ask.kind === 'typo') store(ask.entry);
          else {
            setAsk(null);
            update(removeEntry(diary, ask.entry.date), profile);
          }
        }}
      />
    </ScrollView>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  container: { padding: 20, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  muted: { fontSize: 15, color: colors.textMuted, textAlign: 'center' },
  box: { backgroundColor: colors.cardInset, borderRadius: radius, padding: 16, gap: 6 },
  warn: { backgroundColor: colors.warnBg, borderColor: colors.warnBorder, borderWidth: 1 },
  boxTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  boxText: { fontSize: 15, color: colors.textMuted, lineHeight: 21 },
  numbers: { flexDirection: 'row', gap: 10 },
  number: { flex: 1, backgroundColor: colors.cardInset, borderRadius: 10, padding: 12, gap: 2 },
  big: { fontSize: 20, fontWeight: '700', color: colors.text },
  small: { fontSize: 14, color: colors.textFaint, lineHeight: 20 },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  entryDate: { flex: 1, fontSize: 15, color: colors.textMuted },
  entryKg: { fontSize: 15, fontWeight: '600', color: colors.text },
  delete: { paddingVertical: 12, paddingLeft: 8 },
  deleteText: { fontSize: 14, color: colors.error },
  note: { fontSize: 14, color: colors.textFaint, lineHeight: 20, textAlign: 'center' },
}));
