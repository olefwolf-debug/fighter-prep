// Hinweis, der nur in der Vorschau-Version (GitHub Pages) erscheint.

import { StyleSheet, Text, View } from 'react-native';

import { IS_VORSCHAU } from '@/lib/demo';
import { radius, themed } from '@/theme';

export function VorschauBanner() {
  const styles = useStyles();
  if (!IS_VORSCHAU) return null;
  return (
    <View style={styles.box}>
      <Text style={styles.title}>Vorschau-Version</Text>
      <Text style={styles.text}>
        Nur zum Ansehen der Oberfläche. Eingaben bleiben in diesem Browser. Der Trainingsplan ist ein Beispiel – die KI ist
        hier nicht angeschlossen.
      </Text>
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  box: { backgroundColor: colors.infoBg, borderColor: colors.infoBorder, borderWidth: 1, borderRadius: radius, padding: 14, gap: 4 },
  title: { fontSize: 15, fontWeight: '700', color: colors.infoText },
  text: { fontSize: 14, color: colors.infoText, lineHeight: 20 },
}));
