// Quadratische Buttons mit Kalender- bzw. Plansymbol (aus Views gezeichnet – sieht auf Web, iOS und Android gleich aus,
// ohne zusätzliches Icon-Paket).

import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { themed, useColors } from '@/theme';
import { t } from '@/i18n';

/** Kalenderblatt mit zwei Ringen oben und einem Raster aus Tagen. */
export function CalendarIcon({ size = 20 }: { size?: number }) {
  const color = useColors().text;
  const styles = useStyles();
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

/**
 * Blatt mit Liste (Punkt + Zeile) – Symbol für die Trainingsplanansicht.
 * Gleicher Stil wie das Kalendersymbol: 20 × 20, Strichstärke 1,8, runde Ecken.
 */
export function PlanIcon({ size = 20 }: { size?: number }) {
  const color = useColors().text;
  const styles = useStyles();
  const s = size / 20;
  return (
    <View style={{ width: 20 * s, height: 20 * s }}>
      <View
        style={{
          position: 'absolute',
          top: 1 * s,
          left: 2.5 * s,
          right: 2.5 * s,
          bottom: 1 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
          borderRadius: 3.5 * s,
          paddingHorizontal: 2.2 * s,
          justifyContent: 'center',
          gap: 2.2 * s,
        }}
      >
        {[0, 1, 2].map((r) => (
          <View key={r} style={[styles.listRow, { gap: 1.6 * s }]}>
            <View style={{ width: 2.4 * s, height: 2.4 * s, borderRadius: 0.6 * s, backgroundColor: color }} />
            <View style={{ flex: 1, height: 1.8 * s, borderRadius: 0.9 * s, backgroundColor: color }} />
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * Quadratischer Button (abgerundete Ecken) im Stil der übrigen Knöpfe.
 * Kalender-Button (Trainingsplan) und Plan-Button (Kalender) nutzen genau diesen Baustein → gleiches Format.
 */
export function SquareIconButton({
  onPress,
  label,
  size = SQUARE_BUTTON_SIZE,
  children,
}: {
  onPress: () => void;
  label: string;
  size?: number;
  children: ReactNode;
}) {
  const styles = useStyles();
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      role="button"
      aria-label={label}
      hitSlop={4}
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size },
        hovered && styles.buttonHover,
        pressed && styles.buttonPressed,
      ]}
    >
      {children}
    </Pressable>
  );
}

export const SQUARE_BUTTON_SIZE = 38;

/** Öffnet die Kalenderansicht (rechts neben den Phasen in der Trainingsplanansicht). */
export function CalendarButton({ onPress, size }: { onPress: () => void; size?: number }) {
  return (
    <SquareIconButton onPress={onPress} label={t('Kalenderansicht öffnen')} size={size}>
      <CalendarIcon />
    </SquareIconButton>
  );
}

/** Zurück zur Trainingsplanansicht (an derselben Stelle in der Kalenderansicht). */
export function PlanButton({ onPress, size }: { onPress: () => void; size?: number }) {
  return (
    <SquareIconButton onPress={onPress} label={t('Zur Trainingsplanansicht')} size={size}>
      <PlanIcon />
    </SquareIconButton>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  ring: { position: 'absolute', top: 0, borderRadius: 1, zIndex: 1 },
  grid: { flex: 1, justifyContent: 'center' },
  gridRow: { flexDirection: 'row', justifyContent: 'center' },
  listRow: { flexDirection: 'row', alignItems: 'center' },
  button: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonHover: { borderColor: colors.text },
  buttonPressed: { backgroundColor: colors.cardInset },
}));
