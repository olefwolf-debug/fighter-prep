// Dunkle Fläche oben auf der Startseite („Kampfplakat“): Logo, Uhr und Eckdaten zum Kampf.

import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LanguageButton } from '@/components/language-button';
import { PHASE_INFO } from '@/config/training-config';
import type { StartClock, TimeLeft } from '@/lib/start-clock';
import { DISPLAY_FONT, themed, useColors } from '@/theme';
import type { FighterProfile } from '@/types/profile';
import { daysText, lang, msg, num, showDate, t } from '@/i18n';

/** Große Schrifteinstellungen am Handy gelten, sprengen aber die drei Felder nicht. */
const MAX_SCALE = 1.25;

const STEPS = [msg('Daten'), msg('Plan'), msg('Kampf')];

function Tile({ big, small, active }: { big: string; small: string; active?: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.tile, active && styles.tileActive]}>
      <Text style={[styles.big, active && styles.onActive]} maxFontSizeMultiplier={MAX_SCALE}>
        {big}
      </Text>
      <Text style={[styles.small, active && styles.onActive]} maxFontSizeMultiplier={MAX_SCALE}>
        {small}
      </Text>
    </View>
  );
}

function Clock({ left }: { left: TimeLeft }) {
  const styles = useStyles();
  // „Tag“ ist im Deutschen ein Hauptwort, auf Englisch und Spanisch stehen Einheiten klein.
  const word = left.days === 1 ? t('Tag') : t('Tage');
  const days = lang() === 'de' ? word : word.toLowerCase();
  const two = (n: number) => String(n).padStart(2, '0');
  if (left.hours === null || left.minutes === null) {
    return (
      <View style={styles.tiles} accessible aria-label={daysText(left.days)}>
        <Tile big={String(left.days)} small={days} />
      </View>
    );
  }
  return (
    <View style={styles.tiles} accessible aria-label={t('{0} Tage, {1} Stunden, {2} Minuten', left.days, left.hours, left.minutes)}>
      <Tile big={String(left.days)} small={days} />
      <Tile big={two(left.hours)} small={t('Std.')} />
      <Tile big={two(left.minutes)} small={t('Min.')} />
    </View>
  );
}

const Heading = ({ children }: { children: ReactNode }) => {
  const styles = useStyles();
  return <Text style={styles.heading}>{children}</Text>;
};
const Loud = ({ children }: { children: ReactNode }) => {
  const styles = useStyles();
  return <Text style={styles.loud}>{children}</Text>;
};

/** Tag ohne Uhrzeit in Worten: Heute, Morgen, In 3 Tagen. */
const dayWord = (days: number) => (days === 0 ? t('Heute') : days === 1 ? t('Morgen') : t('In {0} Tagen', days));

function Middle({ clock, profile }: { clock: StartClock; profile: FighterProfile | null }) {
  const styles = useStyles();
  switch (clock.kind) {
    case 'leer':
      return (
        <>
          <Heading>{t('In drei Schritten zum Kampf')}</Heading>
          <View style={styles.tiles}>
            {STEPS.map((s, i) => (
              <Tile key={s} big={String(i + 1)} small={t(s)} active={i === 0} />
            ))}
          </View>
        </>
      );
    case 'kampf':
      return (
        <>
          <Heading>{t('Bis zum Kampf')}</Heading>
          <Clock left={clock.left} />
          {!profile?.fightTime ? (
            <Pressable
              role="button"
              hitSlop={8}
              style={({ pressed }) => [styles.link, pressed && styles.pressed]}
              onPress={() => router.push({ pathname: '/eingabe', params: { bearbeiten: '1' } })}
            >
              <Text style={styles.linkText}>{t('Uhrzeit des Kampfes eintragen')}</Text>
            </Pressable>
          ) : null}
          {clock.weighInDays !== null ? (
            <Text style={styles.line}>
              {clock.weighInDays === 0 ? t('Heute ist Wiegen.') : clock.weighInDays === 1 ? t('Morgen ist Wiegen.') : t('Noch {0} Tage bis zum Wiegen', clock.weighInDays)}
            </Text>
          ) : null}
        </>
      );
    case 'kampftag':
      return (
        <>
          <Loud>{t('Heute ist Kampf')}</Loud>
          {clock.left ? <Clock left={clock.left} /> : null}
        </>
      );
    case 'vorbei':
      return <Loud>{t('Dein Kampf ist vorbei')}</Loud>;
    case 'training':
      if (!clock.next) return <Heading>{t('Noch kein Training eingetragen')}</Heading>;
      return (
        <>
          <Heading>{t('Nächstes Training: {0}', t(clock.next.title))}</Heading>
          {clock.next.hours === null ? <Loud>{dayWord(clock.next.days)}</Loud> : <Clock left={clock.next} />}
        </>
      );
  }
}

/** Unterste Zeile: links Sportart und Gewicht, rechts Datum oder Trainingswoche. */
function facts(clock: StartClock, profile: FighterProfile): [string, string | null] {
  const sport = t(profile.sport);
  if (clock.kind === 'training') {
    const phase = clock.phaseKey ? t(PHASE_INFO[clock.phaseKey].name) : null;
    return [sport, clock.week !== null && phase ? t('Woche {0}, {1}', clock.week, phase) : null];
  }
  return [
    profile.targetWeightKg !== null ? t('{0} bis {1} kg', sport, num(profile.targetWeightKg)) : sport,
    profile.fightDate ? `${showDate(profile.fightDate)}${profile.fightTime ? `, ${profile.fightTime}` : ''}` : null,
  ];
}

/** clock = null: Daten werden noch geladen (nur das Logo zeigen). */
export function FightPoster({ clock, profile }: { clock: StartClock | null; profile: FighterProfile | null }) {
  const styles = useStyles();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const line = clock && profile ? facts(clock, profile) : null;
  return (
    <View style={[styles.poster, { paddingTop: insets.top + 8 }]}>
      <View style={styles.inner}>
        <View style={styles.top}>
          <LanguageButton />
          {profile ? (
            <Pressable
              role="button"
              aria-label={t('Daten bearbeiten')}
              hitSlop={8}
              style={({ pressed }) => [styles.icon, pressed && styles.pressed]}
              onPress={() => router.push({ pathname: '/eingabe', params: { bearbeiten: '1' } })}
            >
              <SymbolView name={{ ios: 'person', android: 'person', web: 'person' }} tintColor={colors.posterText} size={26} />
            </Pressable>
          ) : null}
        </View>
        <View role="heading" accessible aria-label="Fighter Prep">
          <Text style={styles.logo} maxFontSizeMultiplier={1}>
            FIGHTER
          </Text>
          <Text style={[styles.logo, styles.logoAccent]} maxFontSizeMultiplier={1}>
            PREP
          </Text>
        </View>
        {clock ? <Middle clock={clock} profile={profile} /> : null}
        {line ? (
          <View style={styles.facts}>
            <Text style={styles.line}>{line[0]}</Text>
            {line[1] ? <Text style={styles.line}>{line[1]}</Text> : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  poster: { backgroundColor: colors.poster, paddingHorizontal: 20, paddingBottom: 20 },
  inner: { width: '100%', maxWidth: 680, alignSelf: 'center', gap: 16 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  icon: { width: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  logo: { fontFamily: DISPLAY_FONT, fontSize: 68, lineHeight: 62, color: colors.posterText },
  logoAccent: { color: colors.posterAccent },
  heading: { fontSize: 17, lineHeight: 23, color: colors.posterText },
  loud: { fontFamily: DISPLAY_FONT, fontSize: 48, lineHeight: 50, color: colors.posterText },
  tiles: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, backgroundColor: colors.posterTile, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 4, alignItems: 'center' },
  tileActive: { backgroundColor: colors.posterAccent },
  big: { fontFamily: DISPLAY_FONT, fontSize: 48, lineHeight: 50, color: colors.posterText },
  small: { fontSize: 14, lineHeight: 19, color: colors.posterMuted, textAlign: 'center' },
  onActive: { color: colors.posterAccentText },
  facts: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 12, rowGap: 2 },
  line: { fontSize: 15, lineHeight: 21, color: colors.posterText },
  link: { alignSelf: 'flex-start' },
  linkText: { fontSize: 15, lineHeight: 21, color: colors.posterAccent, textDecorationLine: 'underline' },
}));
