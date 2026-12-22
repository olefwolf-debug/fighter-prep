// Ein Stück des Phasen-Rahmens hinter einem Tag. Alle Stücke zusammen ergeben einen durchgehenden Rahmen.

import { StyleSheet, View } from 'react-native';

import type { PhaseFrame } from '@/lib/plan-calendar';
import { usePhaseColor } from '@/theme';

/** Abstand der Linie zum Feldrand, damit sich die Rahmen zweier Phasen nicht berühren. */
const GAP = 1.5;

export function PhaseOutline({ frame, line, radius }: { frame: PhaseFrame; line: number; radius: number }) {
  const borderColor = usePhaseColor()(frame.phaseKey);
  const { top, right, bottom, left } = frame;
  return (
    <View style={styles.fill}>
      <View
        style={{
          position: 'absolute',
          top: top ? GAP : 0,
          right: right ? GAP : 0,
          bottom: bottom ? GAP : 0,
          left: left ? GAP : 0,
          borderColor,
          borderTopWidth: top ? line : 0,
          borderRightWidth: right ? line : 0,
          borderBottomWidth: bottom ? line : 0,
          borderLeftWidth: left ? line : 0,
          borderTopLeftRadius: top && left ? radius : 0,
          borderTopRightRadius: top && right ? radius : 0,
          borderBottomLeftRadius: bottom && left ? radius : 0,
          borderBottomRightRadius: bottom && right ? radius : 0,
        }}
      />
      {frame.topLeft ? <InnerCorner v="top" h="left" line={line} color={borderColor} /> : null}
      {frame.topRight ? <InnerCorner v="top" h="right" line={line} color={borderColor} /> : null}
      {frame.bottomLeft ? <InnerCorner v="bottom" h="left" line={line} color={borderColor} /> : null}
      {frame.bottomRight ? <InnerCorner v="bottom" h="right" line={line} color={borderColor} /> : null}
    </View>
  );
}

/** Innenecke: zwei kurze Linien im selben Abstand zum Feldrand wie der Rahmen, damit kein Knick entsteht. */
function InnerCorner({ v, h, line, color }: { v: 'top' | 'bottom'; h: 'left' | 'right'; line: number; color: string }) {
  const length = GAP + line;
  return (
    <>
      <View style={[styles.corner, { [v]: GAP, [h]: 0, width: length, borderColor: color, [v === 'top' ? 'borderTopWidth' : 'borderBottomWidth']: line }]} />
      <View style={[styles.corner, { [h]: GAP, [v]: 0, height: length, borderColor: color, [h === 'left' ? 'borderLeftWidth' : 'borderRightWidth']: line }]} />
    </>
  );
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, pointerEvents: 'none' },
  corner: { position: 'absolute' },
});
