import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { themed } from '@/theme';
import { t } from '@/i18n';

/** Pflichthinweis: wird auf jeder Seite mit Planinhalten angezeigt. */
export function Disclaimer() {
  const styles = useStyles();
  return (
    <View style={styles.box}>
      <Text style={styles.heading}>{t('Wichtiger Hinweis')}</Text>
      <Text style={styles.text}>{t('Fighter Prep bietet nur Orientierung und ersetzt keine medizinische Beratung. Sprich vor einer Diät oder einem Weightcut mit einer Ärztin, einem Arzt oder einer qualifizierten Ernährungsfachkraft. Brich bei Schwindel, Herzrasen oder anderen Beschwerden sofort ab.')}</Text>
    </View>
  );
}

/** Kurzfassung für die Startseite: eine Zeile, Antippen zeigt den ganzen Hinweis. */
export function DisclaimerLine() {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  if (open) return <Disclaimer />;
  return (
    <Pressable role="button" aria-expanded={false} hitSlop={8} style={styles.line} onPress={() => setOpen(true)}>
      <Text style={styles.lineText}>
        {t('Ersetzt keinen ärztlichen Rat.')} <Text style={styles.more}>{t('Mehr dazu')}</Text>
      </Text>
    </Pressable>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  line: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 14, minHeight: 44 },
  lineText: { fontSize: 14, lineHeight: 20, color: colors.textMuted },
  more: { textDecorationLine: 'underline', color: colors.primary },
  box: {
    backgroundColor: colors.warnBgStrong,
    borderColor: colors.warnBorderStrong,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 6,
  },
  heading: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.warnTitle,
  },
  text: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.warnText,
  },
}));
