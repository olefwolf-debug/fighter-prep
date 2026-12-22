// Knopf „Als PDF teilen“: baut das Dokument erst beim Antippen und zeigt Fehler direkt darunter.

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/form';
import { pdfName } from '@/lib/share/plan-html';
import { sharePdf } from '@/lib/share/share-pdf';
import { themed } from '@/theme';
import { t } from '@/i18n';

export function SharePdfButton({ name, html }: { name: string; html: () => string }) {
  const styles = useStyles();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const share = async () => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await sharePdf(html(), pdfName(name));
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };
  return (
    <View style={styles.wrap}>
      <Button title={busy ? t('PDF wird erstellt …') : t('Als PDF teilen')} variant="secondary" onPress={share} disabled={busy} />
      {failed ? <Text style={styles.error}>{t('Das PDF konnte nicht erstellt werden. Bitte versuche es noch einmal.')}</Text> : null}
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  wrap: { gap: 6 },
  error: { fontSize: 14, lineHeight: 20, color: colors.error },
}));
