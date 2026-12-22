import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Animated, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Disclaimer } from '@/components/disclaimer';
import { OtherLanguageNote } from '@/components/other-language-note';
import { Button } from '@/components/form';
import { SharePdfButton } from '@/components/share-pdf-button';
import { TrainingPlanView } from '@/components/training-plan-view';
import { VorschauBanner } from '@/components/vorschau-banner';
import { requestTrainingPlan } from '@/lib/api';
import { localIsoDate } from '@/lib/calendar';
import { startFlipToCalendar } from '@/lib/flip';
import { isOutdated } from '@/lib/plan-store';
import { trainingPlanHtml } from '@/lib/share/plan-html';
import { fightDays } from '@/lib/training/phases';
import { isLegacyPlan } from '@/lib/training/plan-schema';
import { trainingNotices } from '@/lib/training/rules';
import {
  deleteCandidatePlan,
  loadCandidatePlan,
  loadProfile,
  loadTrainingPlan,
  saveTrainingPlan,
  type StoredTrainingPlan,
} from '@/lib/storage';
import { radius, themed, useColors } from '@/theme';
import { isKnownSport, type FighterProfile } from '@/types/profile';
import { showDate, t } from '@/i18n';

/** Umgesetzte / nicht umgesetzte Wünsche – nur als reiner Text angezeigt. */
function WishList({ stored }: { stored: StoredTrainingPlan }) {
  const styles = useStyles();
  const done = stored.plan.wuensche_umgesetzt ?? [];
  const notDone = stored.plan.wuensche_nicht_umgesetzt ?? [];
  if (done.length === 0 && notDone.length === 0) return null;
  return (
    <View style={styles.card}>
      <Text style={styles.boxTitle}>{t('Deine Wünsche')}</Text>
      {done.map((wish, i) => (
        <Text key={`d${i}`} style={styles.tip}>
          ✓ {t(wish)}
        </Text>
      ))}
      {notDone.map((wish, i) => (
        <Text key={`n${i}`} style={styles.tip}>
          ✗ {wish}
        </Text>
      ))}
    </View>
  );
}

export default function TrainingPlanScreen() {
  const styles = useStyles();
  const colors = useColors();
  // von=kalender: Der Kalender hat sich weggedreht → diese Seite hereindrehen.
  const { neu, von } = useLocalSearchParams<{ neu?: string; von?: string }>();
  const [profile, setProfile] = useState<FighterProfile | null | undefined>(undefined);
  const [stored, setStored] = useState<StoredTrainingPlan | null>(null);
  const [candidate, setCandidate] = useState<StoredTrainingPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const autoStarted = useRef(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  // Umblätter-Animation zum Kalender: 0 = Seite liegt normal, 1 = um 90° weggedreht.
  const [flip] = useState(() => new Animated.Value(von === 'kalender' ? 1 : 0));
  const flipped = useRef(von === 'kalender');

  const openCalendar = useCallback(() => {
    if (flipped.current) return;
    flipped.current = true;
    Animated.timing(flip, { toValue: 1, duration: 260, useNativeDriver: Platform.OS !== 'web' }).start(() => {
      startFlipToCalendar();
      router.dismissTo('/kalender');
    });
  }, [flip]);

  const create = useCallback(async (profile: FighterProfile, stored: StoredTrainingPlan | null) => {
    setLoading(true);
    setError(null);
    try {
      const result = await requestTrainingPlan(profile);
      // Erst nach Erfolg speichern – bei einem Fehler bleibt der bisherige Plan erhalten.
      const next: StoredTrainingPlan = {
        ...result,
        profile,
        createdAt: new Date().toISOString(),
        version: (stored?.version ?? 0) + 1,
      };
      await saveTrainingPlan(next);
      await deleteCandidatePlan();
      setStored(next);
      setCandidate(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('Unbekannter Fehler.'));
    } finally {
      setLoading(false);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      // Zurück aus dem Kalender: Seite wieder hereindrehen.
      if (flipped.current) {
        flipped.current = false;
        Animated.timing(flip, { toValue: 0, duration: 260, useNativeDriver: Platform.OS !== 'web' }).start();
      }
      Promise.all([loadProfile(), loadTrainingPlan(), loadCandidatePlan()]).then(([p, t, c]) => {
        setProfile(p);
        setStored(t);
        setCandidate(c);
        // „Deine Daten haben sich geändert – Neu erstellen“: direkt einmal starten.
        if (neu === '1' && p && isKnownSport(p.sport) && !autoStarted.current) {
          autoStarted.current = true;
          create(p, t);
        }
      });
    }, [neu, create, flip]),
  );

  const acceptCandidate = async () => {
    if (!candidate) return;
    await saveTrainingPlan(candidate);
    await deleteCandidatePlan();
    setStored(candidate);
    setCandidate(null);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };
  const keepOld = async () => {
    await deleteCandidatePlan();
    setCandidate(null);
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
        <Text style={styles.muted}>{t('Noch keine Daten gespeichert.')}</Text>
        <Button title={t('Daten eingeben')} onPress={() => router.replace('/eingabe')} />
      </View>
    );
  }

  if (!isKnownSport(profile.sport)) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{t('Die Kampfsportart „{0}“ gibt es in der App nicht mehr. Bitte wähle eine Sportart aus der Liste – dann wird dein Plan passend erstellt.', profile.sport)}</Text>
        <Button title={t('Sportart wählen')} onPress={() => router.push({ pathname: '/eingabe', params: { bearbeiten: '1' } })} />
      </View>
    );
  }

  const outdated = isOutdated(stored, profile);
  const legacy = !!stored && isLegacyPlan(stored.plan);
  const todayIso = localIsoDate(new Date());
  const fightPassed = profile.fightDate !== null && profile.fightDate < todayIso;
  const notices = trainingNotices(profile);

  const flipStyle = {
    flex: 1,
    transform: [{ perspective: 1200 }, { rotateY: flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] }) }],
    opacity: flip.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
  };

  return (
    <Animated.View style={flipStyle}>
    <ScrollView ref={scrollRef} contentContainerStyle={styles.container}>
      <VorschauBanner />
      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.infoBox}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.infoText}>{t('Dein Plan wird erstellt und auf Sicherheit geprüft. Das kann 1–2 Minuten dauern – bitte die App offen lassen.')}</Text>
        </View>
      ) : null}

      {!stored && !loading ? (
        <View style={styles.infoBox}>
          <Text style={styles.title}>{t('Dein Zusatztraining')}</Text>
          <Text style={styles.infoText}>{t('Die App berechnet die Phasen deines Camps (Aufbau, Spezifik, Peak, Taper) rückwärts vom Kampftag und legt Grenzen für Umfang und Intensität fest. Die KI plant innerhalb dieser Grenzen Kraft-, Konditions- und Erholungseinheiten passend zu deinem regulären Training.')}</Text>
        </View>
      ) : null}

      {outdated && !loading ? (
        <View style={styles.warnBox}>
          <Text style={styles.boxTitle}>{t('Veraltet')}</Text>
          <Text style={styles.warnText}>{t('Deine Angaben haben sich seit der Erstellung geändert. Erstelle den Plan neu, damit er wieder passt.')}</Text>
        </View>
      ) : null}

      {legacy && !loading && !fightPassed ? (
        <View style={styles.warnBox}>
          <Text style={styles.boxTitle}>{t('Alter Plan – neu erstellen')}</Text>
          <Text style={styles.warnText}>{t('Dieser Plan stammt aus einer älteren App-Version. Neue Pläne nutzen die geprüfte Übungsbibliothek mit Anleitung zu jeder Übung und passen genauer zu deiner Sportart. Tippe auf „Plan neu erstellen“ – dein alter Plan bleibt sichtbar, bis der neue fertig ist.')}</Text>
        </View>
      ) : null}

      {candidate && !loading ? (
        <View style={styles.candidateBox}>
          <Text style={styles.boxTitle}>{t('Dein angepasster Plan ist fertig')}</Text>
          <Text style={styles.infoText}>{t('Vergleiche ihn unten mit deinem bisherigen Plan. Der bisherige bleibt, bis du den neuen übernimmst.')}</Text>
          <Button title={t('Neuen Plan übernehmen')} onPress={acceptCandidate} />
          <Button title={t('Alten behalten')} variant="secondary" onPress={keepOld} />
          <Text style={styles.sectionLabel}>{t('Neuer Plan')}</Text>
          <TrainingPlanView
            plan={candidate.plan}
            phases={candidate.phases}
            regular={candidate.profile.trainingSessions}
            todayIso={todayIso}
            fight={fightDays(candidate.profile) ?? undefined}
          />
          <WishList stored={candidate} />
          <Text style={styles.sectionLabel}>{t('Bisheriger Plan')}</Text>
        </View>
      ) : null}

      {fightPassed ? (
        <>
          <Text style={styles.muted}>{t('Der Kampftag liegt in der Vergangenheit. Trage einen neuen ein oder wähle „Ich habe noch kein Kampfdatum“.')}</Text>
          <Button title={t('Kampfdatum hat sich geändert')} onPress={() => router.push('/kampf-geaendert')} />
        </>
      ) : (
        <>
          <Button
            title={loading ? t('Wird erstellt …') : stored ? t('Plan neu erstellen') : t('Trainingsplan erstellen')}
            variant={stored && !outdated && !legacy ? 'secondary' : 'primary'}
            onPress={() => {
              if (!loading) create(profile, stored);
            }}
            disabled={loading}
          />
          {stored && !outdated && !legacy && !loading ? (
            <Button title={t('Plan anpassen')} variant="secondary" onPress={() => router.push('/plan-anpassen')} />
          ) : null}
        </>
      )}

      {notices.length > 0 ? (
        <View style={styles.warnBox}>
          <Text style={styles.boxTitle}>{t('Wichtig für dich')}</Text>
          {notices.map((n, i) => (
            <Text key={i} style={styles.warnText}>
              • {n}
            </Text>
          ))}
        </View>
      ) : null}

      {stored ? (
        <>
          <TrainingPlanView
            plan={stored.plan}
            phases={stored.phases}
            regular={stored.profile.trainingSessions}
            todayIso={todayIso}
            fight={fightDays(stored.profile) ?? undefined}
            onOpenCalendar={openCalendar}
          />
          {stored.profile.fightDate === null ? (
            <Text style={styles.small}>{t('Ohne Kampfdatum: Nach der Entlastungswoche beginnt der Zyklus wieder mit der Belastung. Sobald du ein Kampfdatum hast, trage es unter „Kampfdatum hat sich geändert“ ein.')}</Text>
          ) : null}

          <OtherLanguageNote created={stored.lang} />
          <WishList stored={stored} />

          {stored.plan.injuryNote ? (
            <View style={styles.warnBox}>
              <Text style={styles.boxTitle}>{t('Deine Beschwerden')}</Text>
              <Text style={styles.warnText}>{t(stored.plan.injuryNote)}</Text>
            </View>
          ) : null}

          {stored.plan.generalTips.length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.boxTitle}>{t('Tipps')}</Text>
              {stored.plan.generalTips.map((tip, i) => (
                <Text key={i} style={styles.tip}>
                  • {t(tip)}
                </Text>
              ))}
            </View>
          ) : null}

          {!outdated && !legacy && !fightPassed && !loading ? <SharePdfButton name={t('Trainingsplan')} html={() => trainingPlanHtml(stored)} /> : null}

          <Text style={styles.small}>{t('Erstellt am {0} · Pläne werden von einer KI erstellt und vom Code auf feste Grenzen geprüft. Bei Schmerzen Training abbrechen.', showDate(localIsoDate(new Date(stored.createdAt))))}</Text>
        </>
      ) : null}

      <Disclaimer />
    </ScrollView>
    </Animated.View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  container: { padding: 20, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  muted: { fontSize: 15, color: colors.textMuted, textAlign: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  card: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 20, paddingBottom: 4, gap: 6 },
  infoBox: { backgroundColor: colors.cardInset, borderRadius: radius, padding: 16, gap: 10 },
  infoText: { fontSize: 15, color: colors.textMuted, lineHeight: 21 },
  warnBox: { backgroundColor: colors.warnBg, borderColor: colors.warnBorder, borderWidth: 1, borderRadius: radius, padding: 14, gap: 4 },
  warnText: { fontSize: 14, color: colors.warnText, lineHeight: 20 },
  errorBox: { backgroundColor: colors.errorBg, borderColor: colors.error, borderWidth: 1, borderRadius: radius, padding: 14 },
  errorText: { fontSize: 14, color: colors.error, lineHeight: 20 },
  boxTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  tip: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  small: { fontSize: 12, color: colors.textFaint, textAlign: 'center' },
  candidateBox: { backgroundColor: colors.okBg, borderColor: colors.okBorder, borderWidth: 1, borderRadius: radius, padding: 14, gap: 10 },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: colors.textMuted, marginTop: 6 },
}));
