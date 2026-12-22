// Freie Zeiten für Zusatztraining: pro Wochentag „keine Zeit“ oder 1–2 Zeitfenster.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Checkbox, ErrorText } from '@/components/form';
import { TimeField } from '@/components/picker-field';
import { TRAINING } from '@/config/training-config';
import { themed } from '@/theme';
import { emptyAvailabilityDraft, newId, WEEKDAYS, type ProfileDraft, type WindowDraft, type Weekday } from '@/types/profile';
import { t } from '@/i18n';

export function AvailabilityEditor({
  draft,
  errors,
  onChange,
  hint,
}: {
  draft: ProfileDraft;
  errors: Record<string, string>;
  onChange: (patch: Partial<ProfileDraft>) => void;
  /** Ehrlicher Hinweis aus dem Code, z. B. „Mit deinen Zeiten passen höchstens 2 Zusatzeinheiten“. */
  hint?: string | null;
}) {
  const styles = useStyles();
  const on = draft.availabilityOn ?? false;
  const all = draft.availability ?? emptyAvailabilityDraft();
  const setDay = (day: Weekday, windows: WindowDraft[]) => onChange({ availability: { ...all, [day]: windows } });

  return (
    <View style={styles.wrap}>
      <Checkbox
        label={t('Ich möchte angeben, wann ich Zeit für Zusatztraining habe')}
        value={on}
        onChange={(v) => onChange({ availabilityOn: v, availability: all })}
      />
      {!on ? (
        <Text style={styles.muted}>{t('Ohne Angabe sucht der Plan passende Tage und Uhrzeiten selbst aus.')}</Text>
      ) : (
        <>
          <Text style={styles.muted}>{t('Trage nur die Zeiten ein, in denen du wirklich trainieren kannst. Tage ohne Zeitfenster gelten als „keine Zeit“.')}</Text>
          {WEEKDAYS.map((d) => {
            const windows = all[d.value];
            return (
              <View key={d.value} style={styles.day}>
                <View style={styles.dayHead}>
                  <Text style={styles.dayName}>{t(d.label)}</Text>
                  {windows.length === 0 ? <Text style={styles.noTime}>{t('keine Zeit')}</Text> : null}
                </View>
                {windows.map((w, i) => {
                  const key = `availability.${d.value}.${w.id}`;
                  return (
                    <View key={w.id} style={styles.windowBox}>
                      <View style={styles.row}>
                        <TimeField
                          label={windows.length > 1 ? t('Von (Fenster {0})', i + 1) : t('Von')}
                          value={w.start}
                          onChange={(start) => setDay(d.value, windows.map((x) => (x.id === w.id ? { ...x, start } : x)))}
                        />
                        <TimeField
                          label={t('Bis')}
                          value={w.end}
                          onChange={(end) => setDay(d.value, windows.map((x) => (x.id === w.id ? { ...x, end } : x)))}
                        />
                      </View>
                      <ErrorText error={errors[key]} />
                      <Pressable
                        onPress={() => setDay(d.value, windows.filter((x) => x.id !== w.id))}
                        role="button"
                        aria-label={t('Zeitfenster {0} entfernen', t(d.label))}
                      >
                        <Text style={styles.remove}>{t('Entfernen')}</Text>
                      </Pressable>
                    </View>
                  );
                })}
                {windows.length < TRAINING.maxWindowsPerDay ? (
                  <Pressable
                    onPress={() => setDay(d.value, [...windows, { id: newId(), start: '', end: '' }])}
                    role="button"
                    aria-label={t('Zeitfenster am {0} hinzufügen', t(d.label))}
                  >
                    <Text style={styles.add}>{t('+ Zeitfenster')}</Text>
                  </Pressable>
                ) : null}
              </View>
            );
          })}
          <ErrorText error={errors.availability} />
          {hint ? <Text style={styles.hint}>{hint}</Text> : null}
        </>
      )}
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  wrap: { gap: 10 },
  muted: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  day: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, gap: 8 },
  dayHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dayName: { fontSize: 15, fontWeight: '700', color: colors.text },
  noTime: { fontSize: 14, color: colors.textMuted },
  windowBox: { gap: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  remove: { fontSize: 14, color: colors.error },
  add: { fontSize: 14, fontWeight: '600', color: colors.primary },
  hint: { fontSize: 14, color: colors.text, lineHeight: 20, fontWeight: '600' },
}));
