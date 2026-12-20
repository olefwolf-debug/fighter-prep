// Quadratischer Button mit Kalendersymbol (aus Views gezeichnet – sieht auf Web, iOS und Android gleich aus,
// ohne zusätzliches Icon-Paket).

import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

/** Kalenderblatt mit zwei Ringen oben und einem Raster aus Tagen. */
export function CalendarIcon({ color = colors.text, size = 20 }: { color?: string; size?: number }) {
  const s = size / 20;
  return (
    <View style={{ width: 20 * s, height: 20 * s }}>
      <View style={[styles.ring, { left: 5 * s, height: 5 * s, width: 2 * s, backgroundColor: color }]} />
      <View style={[styles.ring, { right: 5 * s, height: 5 * s, width: 2 * s, backgroundColor: color }]} />
      <View
        style={{
          position: 'absolute',
          top: 2 * s,
          left: 1 * s,
          right: 1 * s,
          bottom: 1 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
          borderRadius: 3.5 * s,
          overflow: 'hidden',
        }}
      >
        <View style={{ height: 3.5 * s, backgroundColor: color }} />
        <View style={[styles.grid, { padding: 1.6 * s, gap: 1.6 * s }]}>
          {[0, 1].map((r) => (
            <View key={r} style={[styles.gridRow, { gap: 1.6 * s }]}>
              {[0, 1, 2].map((c) => (
                <View key={c} style={{ width: 2.4 * s, height: 2.4 * s, borderRadius: 0.6 * s, backgroundColor: color }} />
              ))}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/** Quadratischer Button (abgerundete Ecken) im Stil der übrigen Knöpfe. */
export function CalendarButton({ onPress, size = 38 }: { onPress: () => void; size?: number }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      role="button"
      aria-label="Kalenderansicht öffnen"
      hitSlop={4}
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size },
        hovered && styles.buttonHover,
        pressed && styles.buttonPressed,
      ]}
    >
      <CalendarIcon />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ring: { position: 'absolute', top: 0, borderRadius: 1, zIndex: 1 },
  grid: { flex: 1, justifyContent: 'center' },
  gridRow: { flexDirection: 'row', justifyContent: 'center' },
  button: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonHover: { borderColor: colors.text },
  buttonPressed: { backgroundColor: colors.background },
});
