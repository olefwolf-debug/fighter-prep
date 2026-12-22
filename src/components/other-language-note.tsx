// Hinweis, wenn ein gespeicherter Plan in einer anderen Sprache erstellt wurde: Texte der KI übersetzt die App nicht.

import { StyleSheet, Text } from 'react-native';

import { lang, t, type Lang } from '@/i18n';
import { themed } from '@/theme';

/** created fehlt bei Plänen von vor der Sprachauswahl → Deutsch. */
export function OtherLanguageNote({ created = 'de' }: { created?: Lang }) {
  const styles = useStyles();
  if (created === lang()) return null;
  return <Text style={styles.note}>{t('Dieser Plan wurde in einer anderen Sprache erstellt. Texte der KI bleiben so, bis du einen neuen Plan erstellst.')}</Text>;
}

const useStyles = themed((colors) => StyleSheet.create({
  note: { fontSize: 14, lineHeight: 20, color: colors.textMuted },
}));
