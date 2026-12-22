// Karten mit festem Text (Weightcut-Anleitung, Sauna/Bad).

import { StyleSheet, Text, View } from 'react-native';

import type { GuideSection } from '@/lib/nutrition/cut-guide';
import { radius, themed } from '@/theme';
import { t } from '@/i18n';

export function GuideCard({ title, lines, warn }: GuideSection) {
  const styles = useStyles();
  return (
    <View style={[styles.card, warn && styles.warn]}>
      <Text style={styles.title}>{t(title)}</Text>
      {lines.map((l) => (
        <Text key={l} style={styles.text}>
          {lines.length > 1 ? '• ' : ''}
          {t(l)}
        </Text>
      ))}
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  card: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 20, paddingBottom: 4, gap: 8 },
  warn: { backgroundColor: colors.warnBg, borderTopWidth: 0, borderRadius: radius, padding: 16 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  text: { fontSize: 15, color: colors.text, lineHeight: 22 },
}));
