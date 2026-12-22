import { StyleSheet, Text, View } from 'react-native';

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

const useStyles = themed((colors) => StyleSheet.create({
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
