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
import { parseNumber } from '@/lib/profile-validation';
import { loadProfile, loadWeightDiary, saveWeightDiary } from '@/lib/storage';
import { addEntry, applyReview, looksWrong, removeEntry, validKg, type Review, type ReviewStatus, type WeightDiary, type WeightEntry } from '@/lib/weight/diary';
import { addDays, daysBetween, plannedCurve, startBasis } from '@/lib/weight/progress';
import { radius, themed } from '@/theme';
import type { FighterProfile } from '@/types/profile';
import { msg, num, showDate, t } from '@/i18n';

const kg1 = (n: number) => t('{0} kg', num(n, { minimumFractionDigits: 1, maximumFractionDigits: 1 }));

const TITLE: Record<ReviewStatus, string> = {
  'zu-wenig-daten': msg('Noch zu wenige Einträge'),
  'im-plan': msg('✓ Im Plan'),
  'ueber-plan': msg('Etwas über dem Plan'),
  'zu-langsam': msg('⚠ Langsamer als geplant'),
  'zu-schnell': msg('⚠ Zu schnell'),
  'nicht-erreichbar': msg('⚠ Ziel nicht mehr sicher erreichbar'),
  'ziel-erreicht': msg('✓ Ziel erreicht'),
  halten: msg('Gewicht halten'),
  kampfwoche: msg('Kampfwoche'),
};
const WARN: ReviewStatus[] = ['zu-langsam', 'zu-schnell', 'nicht-erreichbar'];

const DAY_OPTIONS = [
  { value: '0', label: msg('Heute') },
  { value: '1', label: msg('Gestern') },
  { value: '2', label: msg('Vorgestern') },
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
        <Text style={styles.muted}>{t('Noch keine Daten gespeichert.')}</Text>
        <Button title={t('Daten eingeben')} onPress={() => router.replace('/eingabe')} />
      </View>
    );
  }
  if (profile.age < WEIGHT_LOSS.minAgeForWeightLoss || !diary) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{t('Das Gewichts-Tagebuch gibt es erst ab 18. Bis dahin hat Wachstum Vorrang.')}</Text>
        <Button title={t('Zu „Heute“')} onPress={() => router.dismissTo('/uebersicht')} />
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
      setError(t('Bitte gib ein Gewicht zwischen {0} und {1} kg ein, z. B. 78,4.', DIARY.minKg, DIARY.maxKg));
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
      <Section title={t('Gewicht eintragen')} hint={t('Am besten jeden Morgen: nach der Toilette, vor dem Frühstück, ohne Kleidung.')}>
        <ChoiceChips label={t('Tag')} options={DAY_OPTIONS} value={back} onChange={setBack} />
        <TextField label={t('Gewicht')} value={text} onChangeText={setText} suffix={t('kg')} inputMode="decimal" placeholder={t('z. B. 78,4')} maxLength={6} error={error} />
        <Button title={t('Speichern')} onPress={submit} />
      </Section>

      {result && diary.entries.length > 0 ? (
        <View style={[styles.box, WARN.includes(result.status) ? styles.warn : null]}>
          <Text style={styles.boxTitle}>{t(TITLE[result.status])}</Text>
          <Text style={styles.boxText}>{result.text}</Text>
          {diary.adjustKcal !== 0 ? (
            <Text style={styles.boxText}>
              {diary.adjustKcal < 0
                ? t('Anpassung insgesamt: bis zu {0} kcal weniger pro Tag, nie unter deine sichere Untergrenze.', -diary.adjustKcal)
                : t('Anpassung insgesamt: {0} kcal mehr pro Tag.', diary.adjustKcal)}
            </Text>
          ) : null}
        </View>
      ) : null}

      {diary.entries.length > 0 ? (
        <Section title={t('Verlauf')}>
          <View style={styles.numbers}>
            <View style={styles.number}>
              <Text style={styles.small}>{t('Schnitt der letzten 7 Tage')}</Text>
              <Text style={styles.big}>{result?.avgKg != null ? kg1(result.avgKg) : '–'}</Text>
            </View>
            {result?.plannedKg != null ? (
              <View style={styles.number}>
                <Text style={styles.small}>{t('Heute geplant')}</Text>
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
          <Text style={styles.small}>{t('Einzelne Tage schwanken durch Wasser, Salz und Essen oft um 1 kg oder mehr. Deshalb zählt der Schnitt der Woche.')}</Text>
          {profile.sex === 'female' ? (
            <Text style={styles.small}>{t('Vor der Periode kann dein Gewicht durch Wasser steigen, auch wenn du Fett abnimmst.')}</Text>
          ) : null}
          {gap > 0.3 ? (
            <Text style={styles.small}>{t('An manchen Tagen plant die App mehr Essen ein, damit dein Körper genug Energie hat. Dadurch landest du am Ende der Diät eher bei {0} statt {1}.', kg1(curve!.realisticEndKg), kg1(curve!.dietEndKg))}</Text>
          ) : null}
        </Section>
      ) : null}

      {list.length > 0 ? (
        <Section title={t('Einträge')}>
          {(showAll ? list : list.slice(0, 7)).map((e) => (
            <View key={e.date} style={styles.entry}>
              <Text style={styles.entryDate}>{showDate(e.date)}</Text>
              <Text style={styles.entryKg}>{kg1(e.kg)}</Text>
              <Pressable
                onPress={() => setAsk({ kind: 'delete', entry: e })}
                role="button"
                aria-label={t('Eintrag vom {0} löschen', showDate(e.date))}
                style={styles.delete}
              >
                <Text style={styles.deleteText}>{t('Löschen')}</Text>
              </Pressable>
            </View>
          ))}
          {list.length > 7 ? (
            <Button title={showAll ? t('Weniger anzeigen') : t('Alle {0} anzeigen', list.length)} variant="secondary" onPress={() => setShowAll(!showAll)} />
          ) : null}
        </Section>
      ) : null}

      <Text style={styles.note}>{t('Belastet dich das tägliche Wiegen oder denkst du ständig ans Essen? Dann lass das Tagebuch weg und sprich mit einer Ärztin oder einem Arzt.')}</Text>
      <Disclaimer />

      <ConfirmDialog
        visible={ask !== null}
        title={ask?.kind === 'delete' ? t('Eintrag löschen?') : t('Stimmt das Gewicht?')}
        message={
          ask?.kind === 'delete'
            ? `${showDate(ask.entry.date)}: ${kg1(ask.entry.kg)}`
            : ask
              ? t('{0} weicht stark von deinen bisherigen Werten ab. Ist das richtig?', kg1(ask.entry.kg))
              : ''
        }
        confirmLabel={ask?.kind === 'delete' ? t('Löschen') : t('Ja, stimmt')}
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
