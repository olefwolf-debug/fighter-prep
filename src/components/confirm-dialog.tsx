// Bestätigungsdialog. „Abbrechen“ ist immer die sichere Standard-Option (oben, hervorgehoben).
// Mit `confirmWord` muss ein Wort (z. B. LÖSCHEN) eingetippt werden, bevor der rote Knopf geht.

import { useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/form';
import { radius, themed } from '@/theme';
import { t } from '@/i18n';

/** Stimmt das eingetippte Wort? (Leerzeichen und Groß-/Kleinschreibung egal) */
export const confirmWordMatches = (typed: string, word: string) => typed.trim().toLocaleUpperCase('de-DE') === word.toLocaleUpperCase('de-DE');

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = t('Abbrechen'),
  onConfirm,
  onCancel,
  danger,
  confirmWord,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Roter Bestätigungsknopf. */
  danger?: boolean;
  /** Muss eingetippt werden, bevor bestätigt werden kann. */
  confirmWord?: string;
}) {
  const styles = useStyles();
  const [typed, setTyped] = useState('');
  // Eingetipptes Wort beim Schließen leeren, damit es beim nächsten Öffnen nicht schon dasteht.
  const cancel = () => {
    setTyped('');
    onCancel();
  };
  const confirm = () => {
    setTyped('');
    onConfirm();
  };
  const [wordBefore, wordAfter] = t('Tippe zur Bestätigung {0} ein:').split('{0}');
  const ok = !confirmWord || confirmWordMatches(typed, confirmWord);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={cancel}>
      <View style={styles.backdrop}>
        <View style={styles.box} role="alertdialog" aria-label={title}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          {confirmWord ? (
            <View style={styles.wordBox}>
              <Text style={styles.wordLabel}>
                {wordBefore}
                <Text style={styles.word}>{confirmWord}</Text>
                {wordAfter}
              </Text>
              <TextInput
                value={typed}
                onChangeText={setTyped}
                autoCapitalize="characters"
                autoCorrect={false}
                aria-label={t('{0} eintippen', confirmWord)}
                style={styles.input}
              />
            </View>
          ) : null}
          {/* Sichere Option zuerst; die Zurück-Taste bedeutet ebenfalls Abbrechen. */}
          <Button title={cancelLabel} variant="secondary" onPress={cancel} />
          <Button title={confirmLabel} variant={danger ? 'danger' : 'primary'} onPress={confirm} disabled={!ok} />
        </View>
      </View>
    </Modal>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: 20 },
  box: { backgroundColor: colors.field, borderRadius: radius, padding: 20, gap: 12, width: '100%', maxWidth: 440 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  message: { fontSize: 15, color: colors.textMuted, lineHeight: 21 },
  wordBox: { gap: 6 },
  wordLabel: { fontSize: 14, color: colors.text },
  word: { fontWeight: '800', color: colors.error },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.field,
  },
}));
