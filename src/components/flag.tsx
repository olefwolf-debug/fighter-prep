// Kleine Flaggen aus einfachen Flächen (keine Bilder, keine Emojis – Windows zeigt Flaggen-Emojis nicht an).

import { StyleSheet, View } from 'react-native';

import type { Lang } from '@/i18n';

const W = 33;
const H = 22;
const ANGLE = (Math.atan2(H, W) * 180) / Math.PI;
const DIAGONAL = 44;

// Echte Flaggenfarben – gelten hell und dunkel gleich.
const F = { black: '#1A1A1A', deRed: '#DD0000', gold: '#FFCE00', blue: '#012169', white: '#FFFFFF', gbRed: '#C8102E', esRed: '#AA151B', esYellow: '#F1BF00' };

const Stripe = ({ color, flex }: { color: string; flex: number }) => <View style={{ flex, backgroundColor: color }} />;

/** Balken durch die Mitte, optional gedreht. */
const Bar = ({ color, width, height, angle = 0 }: { color: string; width: number; height: number; angle?: number }) => (
  <View
    style={{
      position: 'absolute',
      left: (W - width) / 2,
      top: (H - height) / 2,
      width,
      height,
      backgroundColor: color,
      transform: [{ rotate: `${angle}deg` }],
    }}
  />
);

export function Flag({ code }: { code: Lang }) {
  return (
    <View style={styles.flag} aria-hidden>
      {code === 'de' ? (
        <>
          <Stripe color={F.black} flex={1} />
          <Stripe color={F.deRed} flex={1} />
          <Stripe color={F.gold} flex={1} />
        </>
      ) : code === 'es' ? (
        <>
          <Stripe color={F.esRed} flex={1} />
          <Stripe color={F.esYellow} flex={2} />
          <Stripe color={F.esRed} flex={1} />
        </>
      ) : (
        <View style={styles.union}>
          <Bar color={F.white} width={DIAGONAL} height={4.4} angle={ANGLE} />
          <Bar color={F.white} width={DIAGONAL} height={4.4} angle={-ANGLE} />
          <Bar color={F.gbRed} width={DIAGONAL} height={1.6} angle={ANGLE} />
          <Bar color={F.gbRed} width={DIAGONAL} height={1.6} angle={-ANGLE} />
          <Bar color={F.white} width={W} height={7.4} />
          <Bar color={F.white} width={7.4} height={H} />
          <Bar color={F.gbRed} width={W} height={4.4} />
          <Bar color={F.gbRed} width={4.4} height={H} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flag: { width: W, height: H, borderRadius: 5, overflow: 'hidden' },
  union: { flex: 1, backgroundColor: F.blue },
});
