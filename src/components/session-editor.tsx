// Eingabe einer regulären Trainingseinheit (Tag, Uhrzeit, Dauer, Intensität, Art).

import { INPUT_LIMITS } from '@/config/input-limits';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ChoiceChips, TextField } from '@/components/form';
import { TimeField } from '@/components/picker-field';
import { themed } from '@/theme';
import { WEEKDAYS, type SessionDraft } from '@/types/profile';
import { t } from '@/i18n';

const INTENSITIES = Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: String(i + 1) }));

export function SessionEditor({
  index,
  session,
  errors,
  onChange,
  onRemove,
}: {
  index: number;
  session: SessionDraft;
  errors: Record<string, string>;
  onChange: (patch: Partial<SessionDraft>) => void;
  onRemove: () => void;
}) {
  const styles = useStyles();
  const err = (field: string) => errors[`sessions.${session.id}.${field}`];
  const set = onChange;

  return (
    <View style={styles.box}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('Einheit {0}', index + 1)}</Text>
        <Pressable onPress={onRemove} role="button" aria-label={t('Einheit {0} entfernen', index + 1)}>
          <Text style={styles.remove}>{t('Entfernen')}</Text>
        </Pressable>
      </View>

      <ChoiceChips label={t('Tag')} options={WEEKDAYS} value={session.day} onChange={(day) => set({ day })} error={err('day')} />

      <View style={styles.row}>
        <TimeField
          label={t('Uhrzeit')}
          value={session.startTime}
          onChange={(startTime) => set({ startTime })}
          error={err('startTime')}
        />
        <TextField
          label={t('Dauer')}
          value={session.durationMin}
          onChangeText={(durationMin) => set({ durationMin })}
          placeholder="90"
          suffix={t('Min.')}
          inputMode="numeric"
          error={err('durationMin')}
          width={160}
        />
      </View>

      <ChoiceChips
        label={t('Intensität (1 = sehr locker, 10 = maximal)')}
        options={INTENSITIES}
        value={session.intensity}
        onChange={(intensity) => set({ intensity })}
        error={err('intensity')}
      />

      <TextField
        label={t('Art des Trainings')}
        optional
        value={session.type}
        onChangeText={(type) => set({ type })}
        placeholder={t('z. B. Sparring, Technik, Pratzen')}
        error={err('type')}
        maxLength={INPUT_LIMITS.short}
      />
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  box: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    gap: 12,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: colors.text },
  remove: { fontSize: 14, color: colors.error },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
}));
