// Karten mit festem Text (Weightcut-Anleitung, Sauna/Bad).

import { StyleSheet, Text, View } from 'react-native';

import type { GuideSection } from '@/lib/nutrition/cut-guide';
import { colors, radius } from '@/theme';

export function GuideCard({ title, lines, warn }: GuideSection) {
  return (
    <View style={[styles.card, warn && styles.warn]}>
      <Text style={styles.title}>{title}</Text>
      {lines.map((l) => (
        <Text key={l} style={styles.text}>
          {lines.length > 1 ? '• ' : ''}
          {l}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 16, gap: 8 },
  warn: { backgroundColor: colors.warnBg, borderColor: colors.warnBorder, borderWidth: 1 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  text: { fontSize: 15, color: colors.text, lineHeight: 22 },
});
