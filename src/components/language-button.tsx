// Flagge oben links auf der Startseite: Antippen zeigt die anderen Sprachen.

import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Flag } from '@/components/flag';
import { LANGS, lang, t } from '@/i18n';
import { useChangeLanguage } from '@/i18n/provider';
import { radius, themed } from '@/theme';

export function LanguageButton() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const change = useChangeLanguage();
  const [open, setOpen] = useState(false);
  const current = LANGS.find((l) => l.code === lang())!;

  return (
    <>
      <Pressable
        role="button"
        aria-label={t('Sprache ändern, jetzt: {0}', current.name)}
        aria-expanded={open}
        hitSlop={8}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        onPress={() => setOpen(true)}
      >
        <Flag code={current.code} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} aria-label={t('Schließen')} onPress={() => setOpen(false)} />
        <View style={[styles.menu, { top: insets.top + 58 }]}>
          {LANGS.filter((l) => l.code !== current.code).map((l) => (
            <Pressable
              key={l.code}
              role="button"
              aria-label={l.name}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
              onPress={() => {
                setOpen(false);
                change(l.code);
              }}
            >
              <Flag code={l.code} />
              <Text style={styles.name}>{l.name}</Text>
            </Pressable>
          ))}
        </View>
      </Modal>
    </>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  // iOS und Android setzen den Kopfbereich schon ein, im Browser beginnt er ganz am Rand.
  button: { height: 44, justifyContent: 'center', paddingLeft: Platform.OS === 'web' ? 20 : 4, paddingRight: 12 },
  pressed: { opacity: 0.6 },
  backdrop: { ...StyleSheet.absoluteFill },
  menu: {
    position: 'absolute',
    left: 16,
    minWidth: 180,
    backgroundColor: colors.background,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius,
    paddingVertical: 4,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 48, paddingHorizontal: 16 },
  name: { fontSize: 16, color: colors.text },
}));
