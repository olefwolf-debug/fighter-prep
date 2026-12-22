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
import { BLOCK_TEXT, CALL_112, doneText, FIRST_AID, HEAT_CONFIRM, METHOD_LABEL, methodLines, STOP_SIGNS } from '@/lib/nutrition/cut-guide';
import { fightWeek } from '@/lib/nutrition/fight-week';
import { emptySession, heatState, heatStep, stepLooksWrong, type HeatMethod, type HeatSession, type HeatState } from '@/lib/nutrition/heat';
import { parseNumber } from '@/lib/profile-validation';
import { loadCutStopped, loadHeatSession, loadProfile, loadTrainingPlan, loadWeightProgress, saveCutStopped, saveHeatSession } from '@/lib/storage';
import { validKg } from '@/lib/weight/diary';
import { themed } from '@/theme';
import type { FighterProfile } from '@/types/profile';

const fmt = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 1 });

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
      setError(`Bitte gib ein Gewicht zwischen ${DIARY.minKg} und ${DIARY.maxKg} kg ein, z. B. 75,4.`);
      return;
    }
    const kg = Math.round(n * 10) / 10;
    if (lastKg !== null && stepLooksWrong(lastKg, kg) && asked !== kg) {
      setAsked(kg);
      setError(`Vorher waren es ${fmt(lastKg)} kg. Stimmt ${fmt(kg)} kg wirklich? Wieg dich noch einmal. Wenn ja, tippe noch einmal auf den Knopf.`);
      return;
    }
    onSave(kg);
  };
  return (
    <>
      <TextField label={label} value={text} onChangeText={setText} suffix="kg" inputMode="decimal" placeholder="z. B. 75,4" maxLength={6} error={error} />
      <Button title={button} onPress={submit} />
    </>
  );
}

function Confirm({ onDone }: { onDone: () => void }) {
  const styles = useStyles();
  const [on, setOn] = useState<boolean[]>(HEAT_CONFIRM.map(() => false));
  const all = on.every(Boolean);
  return (
    <Section title="Stimmt alles davon?" hint="Nur wenn jeder Punkt stimmt, geht es weiter.">
      {HEAT_CONFIRM.map((label, i) => (
        <Checkbox key={label} label={label} value={on[i]} onChange={(v) => setOn(on.map((x, j) => (j === i ? v : x)))} />
      ))}
      <Button title="Alles stimmt" onPress={onDone} disabled={!all} />
      {!all ? <Text style={styles.muted}>Trifft etwas nicht zu, lass Sauna und Bad heute weg und sprich mit deinem Trainer.</Text> : null}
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
        <Text style={styles.muted}>{data ? 'Diese Seite gibt es erst ab 18.' : 'Noch keine Daten gespeichert.'}</Text>
        <Button title={data ? 'Zu „Heute“' : 'Daten eingeben'} onPress={() => data ? router.dismissTo('/uebersicht') : router.replace('/eingabe')} />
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
        <GuideCard title="Notruf 112" warn lines={[CALL_112]} />
        <GuideCard title="Das jetzt tun" lines={FIRST_AID} />
        <GuideCard
          title="Der Weightcut ist vorbei"
          lines={['Trink und iss wieder normal, auch wenn das Gewicht noch nicht stimmt. Mach für diesen Kampf keinen neuen Versuch.', 'Lass dich ärztlich ansehen, bevor du kämpfst, und sag deinem Trainer Bescheid.']}
        />
      </ScrollView>
    );
  }
  if (state.kind === 'gesperrt') {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <GuideCard title="Heute keine Sauna und kein heißes Bad" lines={[BLOCK_TEXT[state.reason]]} />
        {state.reason === 'gewicht-heute' ? <Button title="Gewicht eintragen" onPress={() => router.push('/gewicht')} /> : null}
        {state.reason === 'kein-cut' && profile.nutrition.wanted ? <Button title="Zum Ernährungsplan" onPress={() => router.dismissTo('/ernaehrungsplan')} /> : null}
        <Button title="Weightcut-Anleitung" variant="secondary" onPress={() => router.push('/weightcut')} />
      </ScrollView>
    );
  }

  const { plan } = state;
  const step = heatStep(plan, session);
  const method = session.method;
  const last = session.rounds.at(-1) ?? session.beforeKg;
  return (
    <ScrollView ref={scrollRef} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Button title="Mir geht es nicht gut" variant="danger" onPress={stop} />
      <Text style={styles.muted}>Zeigt sofort, was zu tun ist, und beendet den Weightcut für diesen Kampf.</Text>

      {step.kind === 'bestaetigen' ? (
        <>
          <GuideCard
            title="Lies das zuerst"
            warn
            lines={[
              'Sauna und heißes Bad sind der gefährlichste Teil vom Weightcut. Es gab dabei Todesfälle, oft weil jemand allein war.',
              `Ziel: ${fmt(plan.targetKg)} kg. Heute dürfen durch Schwitzen höchstens ${fmt(plan.maxLossKg)} kg weg.`,
              'Überlege zuerst, ob lockere Bewegung reicht. Über Nacht wirst du meist auch noch etwas leichter.',
            ]}
          />
          <Confirm onDone={() => update({ ...session, confirmed: true })} />
        </>
      ) : null}

      {step.kind === 'methode' ? (
        <>
          <Text style={styles.heading}>Such dir eins von beiden aus. Später wechseln geht nicht.</Text>
          {(['sauna', 'bad'] as HeatMethod[]).map((m) => (
            <View key={m} style={styles.group}>
              <GuideCard title={METHOD_LABEL[m]} lines={methodLines(m, plan.rounds[m])} />
              <Button title={`${METHOD_LABEL[m]} wählen`} onPress={() => update({ ...session, method: m })} />
            </View>
          ))}
        </>
      ) : null}

      {step.kind === 'vorher' ? (
        <Section title="Wieg dich vor dem Start" hint="Ohne Kleidung, nach der Toilette. Benutze danach immer dieselbe Waage.">
          <WeightInput key="vorher" label="Gewicht jetzt" lastKg={null} button="Weiter" onSave={(kg) => update({ ...session, beforeKg: kg })} />
        </Section>
      ) : null}

      {step.kind === 'durchgang' && method ? (
        <>
          <Section
            title={`Durchgang ${step.no} von höchstens ${step.of}`}
            hint={`Du wiegst ${fmt(last!)} kg. Bis zum Ziel fehlen ${fmt(step.openKg)} kg. Durch Schwitzen dürfen heute noch höchstens ${fmt(step.leftKg)} kg weg.${step.no > 1 ? ` Mach erst mindestens ${WEIGHT_LOSS.heat[method].pauseMin} Minuten Pause. Geh nur weiter, wenn du dich gut fühlst.` : ''}`}
          >
            <WeightInput
              key={session.rounds.length}
              label="Gewicht nach diesem Durchgang, abgetrocknet"
              lastKg={last}
              button="Durchgang fertig"
              onSave={(kg) => update({ ...session, rounds: [...session.rounds, kg] })}
            />
          </Section>
          <GuideCard title="Sofort raus, wenn …" warn lines={[STOP_SIGNS, CALL_112]} />
          <GuideCard title={METHOD_LABEL[method]} lines={methodLines(method, step.of)} />
        </>
      ) : null}

      {step.kind === 'fertig' && method ? (
        <>
          <GuideCard {...doneText(step.reason, method, plan, step.openKg)} />
          <GuideCard title="Achte weiter auf dich" lines={[STOP_SIGNS, CALL_112]} />
        </>
      ) : null}

      {session.beforeKg !== null ? (
        <GuideCard title="Dein Zettel" lines={[`Vorher: ${fmt(session.beforeKg)} kg`, ...session.rounds.map((kg, i) => `Nach Durchgang ${i + 1}: ${fmt(kg)} kg`)]} />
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
