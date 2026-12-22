// Kopf der Übersicht im Stil „Waage“: großes Gewicht, Skala mit Ziel, Tage bis zum Kampf.

import { StyleSheet, Text, View } from 'react-native';

import { weightScale } from '@/lib/weight/scale';
import { themed } from '@/theme';
import { num, showDate, t } from '@/i18n';

const kg1 = (n: number) => t('{0} kg', num(n, { maximumFractionDigits: 1 }));

export interface WeightHeroProps {
  nowKg: number;
  /** Tag des letzten Eintrags; null = Angabe aus den Daten, noch kein Tagebuch. */
  dateIso: string | null;
  startKg: number;
  targetKg: number | null;
  /** Tage bis zum Kampf; null = kein Kampfdatum. */
  daysToFight: number | null;
}

export function WeightHero({ nowKg, dateIso, startKg, targetKg, daysToFight }: WeightHeroProps) {
  const styles = useStyles();
  const scale = targetKg !== null ? weightScale(nowKg, startKg, targetKg) : null;
  const left = (kg: number) => `${scale!.at(kg) * 100}%` as const;
  return (
    <View style={styles.wrap}>
      <View>
        <Text style={styles.label}>{dateIso ? t('Dein Gewicht am {0}', showDate(dateIso)) : t('Dein Gewicht laut deinen Angaben')}</Text>
        <Text style={styles.big} adjustsFontSizeToFit numberOfLines={1}>
          {kg1(nowKg)}
        </Text>
      </View>
      {scale && targetKg !== null ? (
        <View accessible role="img" aria-label={t('Gewicht {0}, Ziel {1}, Start {2}', kg1(nowKg), kg1(targetKg), kg1(startKg))}>
          <View style={styles.scale}>
            {scale.ticks.map((t) => (
              <View key={t.kg} style={[styles.tick, t.major && styles.tickMajor, { left: left(t.kg) }]} />
            ))}
            <View style={[styles.needle, { left: left(nowKg) }]} />
            <View style={[styles.target, { left: left(targetKg) }]} />
          </View>
          <View style={[styles.ends, targetKg > startKg && styles.endsReversed]}>
            <Text style={styles.label}>{t('▲ Ziel {0}', kg1(targetKg))}</Text>
            <Text style={styles.label}>{t('Start {0}', kg1(startKg))}</Text>
          </View>
        </View>
      ) : null}
      {daysToFight !== null && daysToFight >= 0 ? (
        <Text style={styles.days}>
          {daysToFight === 0 ? t('Heute ist dein Kampf.') : daysToFight === 1 ? t('Morgen ist dein Kampf.') : t('Noch {0} Tage bis zum Kampf.', daysToFight)}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  wrap: { gap: 14, paddingBottom: 8 },
  label: { fontSize: 14, color: colors.textMuted },
  big: { fontSize: 64, lineHeight: 86, fontWeight: '300', letterSpacing: -1, color: colors.text, fontVariant: ['tabular-nums'] },
  scale: { height: 48, marginHorizontal: 7 },
  tick: { position: 'absolute', top: 6, width: 1, height: 14, marginLeft: -0.5, backgroundColor: colors.markMuted },
  tickMajor: { width: 2, height: 24, marginLeft: -1, backgroundColor: colors.text },
  needle: { position: 'absolute', top: 0, width: 4, height: 40, marginLeft: -2, borderRadius: 2, backgroundColor: colors.primary },
  target: {
    position: 'absolute',
    top: 34,
    width: 0,
    height: 0,
    marginLeft: -7,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderBottomWidth: 11,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.text,
  },
  ends: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  endsReversed: { flexDirection: 'row-reverse' },
  days: { fontSize: 20, lineHeight: 27, color: colors.text },
}));
