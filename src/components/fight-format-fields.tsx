// Eigenes Kampfformat (freiwillig): Runden und Minuten pro Runde.
// Leer = Standard laut Regelwerk der gewählten Sportart (wird als Platzhalter und Hinweis gezeigt).

import { StyleSheet, Text, View } from 'react-native';

import { FieldLabel, TextField } from '@/components/form';
import { SPORT_PROFILES, formatLabel, type KnownSport } from '@/config/sport-profiles';
import type { ValidationErrors } from '@/lib/profile-validation';
import { themed } from '@/theme';
import type { ProfileDraft } from '@/types/profile';

interface Props {
  draft: ProfileDraft;
  errors: ValidationErrors;
  set: (patch: Partial<ProfileDraft>) => void;
}

export function FightFormatFields({ draft, errors, set }: Props) {
  const styles = useStyles();
  const known = Object.prototype.hasOwnProperty.call(SPORT_PROFILES, draft.sport) ? SPORT_PROFILES[draft.sport as KnownSport] : null;
  const std = known?.formats[0];
  const hint = std
    ? `Leer lassen = Standard laut Regelwerk: ${formatLabel(std.rounds, std.roundSec, std.restSec)} (${std.label}). Kämpfst du in einem anderen Format, trag es ein – das Training wird daran angepasst.`
    : 'Leer lassen, wenn du es nicht weißt. Trägst du es ein, wird das Training daran angepasst.';
  return (
    <View style={styles.box}>
      <FieldLabel label="Dein Kampfformat" optional />
      <View style={styles.row}>
        <TextField
          label="Runden"
          value={draft.fightRounds ?? ''}
          onChangeText={(fightRounds) => set({ fightRounds })}
          placeholder={std ? String(std.rounds) : 'z. B. 3'}
          inputMode="numeric"
          error={errors.fightRounds}
          width={150}
        />
        <TextField
          label="Minuten pro Runde"
          value={draft.roundMinutes ?? ''}
          onChangeText={(roundMinutes) => set({ roundMinutes })}
          placeholder={std ? String(std.roundSec / 60).replace('.', ',') : 'z. B. 3'}
          suffix="Min."
          inputMode="decimal"
          error={errors.roundMinutes}
          width={190}
        />
      </View>
      <Text style={styles.hint}>{hint}</Text>
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  box: { gap: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  hint: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
}));
