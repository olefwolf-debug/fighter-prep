// Aktuelle Zeit, die zu jeder vollen Minute weiterläuft – nur solange der Bildschirm offen ist.

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';

export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(
    useCallback(() => {
      let timer: ReturnType<typeof setTimeout>;
      const tick = () => {
        clearTimeout(timer);
        const d = new Date();
        setNow(d);
        timer = setTimeout(tick, 60000 - (d.getTime() % 60000) + 50);
      };
      tick();
      // Nach dem Entsperren sofort richtig stehen, nicht erst nach einer Minute.
      const sub = AppState.addEventListener('change', (state) => {
        if (state === 'active') tick();
      });
      return () => {
        clearTimeout(timer);
        sub.remove();
      };
    }, []),
  );
  return now;
}
