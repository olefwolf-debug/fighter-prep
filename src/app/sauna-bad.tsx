// Seite „Sauna oder heißes Bad“ am letzten Tag vor dem Wiegen: Freigabe, Bestätigungen, Runden-Zettel, Notfall-Knopf.
// Was erlaubt ist und wann Schluss ist, rechnet heat.ts. Texte: cut-guide.ts. Bewusst ohne Countdown.

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Checkbox, Section, TextField } from '@/components/form';
import { GuideCard } from '@/components/guide-sections';
import { DIARY } from '@/config/diary-config';
import { WEIGHT_LOSS } from '@/config/weight-loss-config';
import { localIsoDate } from '@/lib/calendar';
import { blockText, CALL_112, doneText, FIRST_AID, HEAT_CONFIRM, METHOD_LABEL, methodLines, STOP_SIGNS } from '@/lib/nutrition/cut-guide';
import { fightWeek } from '@/lib/nutrition/fight-week';
import { emptySession, heatState, heatStep, stepLooksWrong, type HeatMethod, type HeatSession, type HeatState } from '@/lib/nutrition/heat';
import { parseNumber } from '@/lib/profile-validation';
import { loadCutStopped, loadHeatSession, loadProfile, loadTrainingPlan, loadWeightProgress, saveCutStopped, saveHeatSession } from '@/lib/storage';
import { validKg } from '@/lib/weight/diary';
import { themed } from '@/theme';
import type { FighterProfile } from '@/types/profile';
import { num, t } from '@/i18n';

const fmt = (n: number) => num(n, { maximumFractionDigits: 1 });

interface Data {
  profile: FighterProfile;
  today: string;
  state: HeatState;
  stopped: boolean;
}

/** Gewicht eintragen; bei einer auffälligen Zahl erst nachfragen. */
function WeightInput({ label, lastKg, button, onSave }: { label: string; lastKg: number | null; button: string; onSave: (kg: number) => void }) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [asked, setAsked] = useState<number | null>(null);
  const submit = () => {
    const n = parseNumber(text);
    if (!validKg(n)) {
      setError(t('Bitte gib ein Gewicht zwischen {0} und {1} kg ein, z. B. 75,4.', DIARY.minKg, DIARY.maxKg));
      return;
    }
    const kg = Math.round(n * 10) / 10;
    if (lastKg !== null && stepLooksWrong(lastKg, kg) && asked !== kg) {
      setAsked(kg);
      setError(t('Vorher waren es {0} kg. Stimmt {1} kg wirklich? Wieg dich noch einmal. Wenn ja, tippe noch einmal auf den Knopf.', fmt(lastKg), fmt(kg)));
      return;
    }
    onSave(kg);
  };
  return (
    <>
      <TextField label={label} value={text} onChangeText={setText} suffix={t('kg')} inputMode="decimal" placeholder={t('z. B. 75,4')} maxLength={6} error={error} />
      <Button title={button} onPress={submit} />
    </>
  );
}

function Confirm({ onDone }: { onDone: () => void }) {
  const styles = useStyles();
  const [on, setOn] = useState<boolean[]>(HEAT_CONFIRM.map(() => false));
  const all = on.every(Boolean);
  return (
    <Section title={t('Stimmt alles davon?')} hint={t('Nur wenn jeder Punkt stimmt, geht es weiter.')}>
      {HEAT_CONFIRM.map((label, i) => (
        <Checkbox key={label} label={t(label)} value={on[i]} onChange={(v) => setOn(on.map((x, j) => (j === i ? v : x)))} />
      ))}
      <Button title={t('Alles stimmt')} onPress={onDone} disabled={!all} />
      {!all ? <Text style={styles.muted}>{t('Trifft etwas nicht zu, lass Sauna und Bad heute weg und sprich mit deinem Trainer.')}</Text> : null}
    </Section>
  );
}

export default function HeatScreen() {
  const styles = useStyles();
  const [data, setData] = useState<Data | null | undefined>(undefined);
  const [session, setSession] = useState<HeatSession>(emptySession());
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  useFocusEffect(
    useCallback(() => {
      const today = localIsoDate(new Date());
      Promise.all([loadProfile(), loadTrainingPlan()]).then(async ([profile, training]) => {
        if (!profile) return setData(null);
        const progress = await loadWeightProgress(profile, today);
        setSession(await loadHeatSession(profile, today));
        const fight = fightWeek(profile, today, training?.plan ?? null, progress);
        setData({ profile, today, state: heatState(profile, fight, progress, today), stopped: await loadCutStopped(profile) });
      });
    }, []),
  );

  if (data === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }
  if (data === null || data.profile.age < WEIGHT_LOSS.minAgeForWeightLoss) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{data ? t('Diese Seite gibt es erst ab 18.') : t('Noch keine Daten gespeichert.')}</Text>
        <Button title={data ? t('Zu „Heute“') : t('Daten eingeben')} onPress={() => data ? router.dismissTo('/uebersicht') : router.replace('/eingabe')} />
      </View>
    );
  }

  const { profile, today, state, stopped } = data;
  const top = () => scrollRef.current?.scrollTo({ y: 0, animated: false });
  const update = (next: HeatSession) => {
    setSession(next);
    saveHeatSession(profile, today, next);
    top();
  };
  const stop = () => {
    // Erst die Hilfe zeigen, dann speichern.
    setData({ ...data, stopped: true });
    saveCutStopped(profile);
    top();
  };

  if (stopped) {
    return (
      <ScrollView ref={scrollRef} contentContainerStyle={styles.container}>
        <GuideCard title={t('Notruf 112')} warn lines={[CALL_112]} />
        <GuideCard title={t('Das jetzt tun')} lines={FIRST_AID} />
        <GuideCard
          title={t('Der Weightcut ist vorbei')}
          lines={[t('Trink und iss wieder normal, auch wenn das Gewicht noch nicht stimmt. Mach für diesen Kampf keinen neuen Versuch.'), t('Lass dich ärztlich ansehen, bevor du kämpfst, und sag deinem Trainer Bescheid.')]}
        />
      </ScrollView>
    );
  }
  if (state.kind === 'gesperrt') {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <GuideCard title={t('Heute keine Sauna und kein heißes Bad')} lines={[blockText(state.reason)]} />
        {state.reason === 'gewicht-heute' ? <Button title={t('Gewicht eintragen')} onPress={() => router.push('/gewicht')} /> : null}
        {state.reason === 'kein-cut' && profile.nutrition.wanted ? <Button title={t('Zum Ernährungsplan')} onPress={() => router.dismissTo('/ernaehrungsplan')} /> : null}
        <Button title={t('Weightcut-Anleitung')} variant="secondary" onPress={() => router.push('/weightcut')} />
      </ScrollView>
    );
  }

  const { plan } = state;
  const step = heatStep(plan, session);
  const method = session.method;
  const last = session.rounds.at(-1) ?? session.beforeKg;
  return (
    <ScrollView ref={scrollRef} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Button title={t('Mir geht es nicht gut')} variant="danger" onPress={stop} />
      <Text style={styles.muted}>{t('Zeigt sofort, was zu tun ist, und beendet den Weightcut für diesen Kampf.')}</Text>

      {step.kind === 'bestaetigen' ? (
        <>
          <GuideCard
            title={t('Lies das zuerst')}
            warn
            lines={[
              t('Sauna und heißes Bad sind der gefährlichste Teil vom Weightcut. Es gab dabei Todesfälle, oft weil jemand allein war.'),
              t('Ziel: {0} kg. Heute dürfen durch Schwitzen höchstens {1} kg weg.', fmt(plan.targetKg), fmt(plan.maxLossKg)),
              t('Überlege zuerst, ob lockere Bewegung reicht. Über Nacht wirst du meist auch noch etwas leichter.'),
            ]}
          />
          <Confirm onDone={() => update({ ...session, confirmed: true })} />
        </>
      ) : null}

      {step.kind === 'methode' ? (
        <>
          <Text style={styles.heading}>{t('Such dir eins von beiden aus. Später wechseln geht nicht.')}</Text>
          {(['sauna', 'bad'] as HeatMethod[]).map((m) => (
            <View key={m} style={styles.group}>
              <GuideCard title={METHOD_LABEL[m]} lines={methodLines(m, plan.rounds[m])} />
              <Button title={t('{0} wählen', t(METHOD_LABEL[m]))} onPress={() => update({ ...session, method: m })} />
            </View>
          ))}
        </>
      ) : null}

      {step.kind === 'vorher' ? (
        <Section title={t('Wieg dich vor dem Start')} hint={t('Ohne Kleidung, nach der Toilette. Benutze danach immer dieselbe Waage.')}>
          <WeightInput key="vorher" label={t('Gewicht jetzt')} lastKg={null} button={t('Weiter')} onSave={(kg) => update({ ...session, beforeKg: kg })} />
        </Section>
      ) : null}

      {step.kind === 'durchgang' && method ? (
        <>
          <Section
            title={t('Durchgang {0} von höchstens {1}', step.no, step.of)}
            hint={t('Du wiegst {0} kg. Bis zum Ziel fehlen {1} kg. Durch Schwitzen dürfen heute noch höchstens {2} kg weg.{3}', fmt(last!), fmt(step.openKg), fmt(step.leftKg), step.no > 1 ? t(' Mach erst mindestens {0} Minuten Pause. Geh nur weiter, wenn du dich gut fühlst.', WEIGHT_LOSS.heat[method].pauseMin) : '')}
          >
            <WeightInput
              key={session.rounds.length}
              label={t('Gewicht nach diesem Durchgang, abgetrocknet')}
              lastKg={last}
              button={t('Durchgang fertig')}
              onSave={(kg) => update({ ...session, rounds: [...session.rounds, kg] })}
            />
          </Section>
          <GuideCard title={t('Sofort raus, wenn …')} warn lines={[STOP_SIGNS, CALL_112]} />
          <GuideCard title={METHOD_LABEL[method]} lines={methodLines(method, step.of)} />
        </>
      ) : null}

      {step.kind === 'fertig' && method ? (
        <>
          <GuideCard {...doneText(step.reason, method, plan, step.openKg)} />
          <GuideCard title={t('Achte weiter auf dich')} lines={[STOP_SIGNS, CALL_112]} />
        </>
      ) : null}

      {session.beforeKg !== null ? (
        <GuideCard title={t('Dein Zettel')} lines={[t('Vorher: {0} kg', fmt(session.beforeKg)), ...session.rounds.map((kg, i) => t('Nach Durchgang {0}: {1} kg', i + 1, fmt(kg)))]} />
      ) : null}
    </ScrollView>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  container: { padding: 20, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  group: { gap: 10 },
  heading: { fontSize: 16, fontWeight: '700', color: colors.text },
  muted: { fontSize: 14, color: colors.textMuted, lineHeight: 19 },
}));
