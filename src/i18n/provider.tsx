// Hält die gewählte Sprache. Beim Wechsel werden alle Bildschirme neu aufgebaut (key), damit kein Text in der alten Sprache stehen bleibt.

import { Fragment, createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { Platform, View } from 'react-native';

import { loadLanguage, saveLanguage } from '@/lib/storage';
import { useColors } from '@/theme';

import { deviceLanguage, setLang, type Lang } from './index';

const ChangeLanguage = createContext<(next: Lang) => void>(() => {});

/** Wechselt die Sprache der App und merkt sie sich. */
export const useChangeLanguage = () => useContext(ChangeLanguage);

const activate = (next: Lang): Lang => {
  setLang(next);
  if (Platform.OS === 'web') document.documentElement.lang = next;
  return next;
};

export function LanguageProvider({ children }: PropsWithChildren) {
  const colors = useColors();
  const [active, setActive] = useState<Lang | null>(null);

  // Gespeicherte Sprache, sonst die Sprache des Geräts.
  useEffect(() => {
    loadLanguage().then((saved) => setActive(activate(saved ?? deviceLanguage())));
  }, []);

  if (!active) return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  return (
    <ChangeLanguage.Provider
      value={(next) => {
        saveLanguage(next);
        setActive(activate(next));
      }}
    >
      <Fragment key={active}>{children}</Fragment>
    </ChangeLanguage.Provider>
  );
}
