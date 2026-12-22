// Eigener Kalender zum Antippen – gleich auf iPhone, Android und im Browser.
// Vergangene Tage und heute sind gesperrt; erlaubt ist morgen bis heute + 2 Jahre.

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { monthTitle } from '@/components/calendar/shared';
import { ErrorText, FieldLabel } from '@/components/form';
import {
  MAX_YEARS_AHEAD,
  WEEKDAY_SHORT,
  addMonths,
  fightDateBounds,
  isWithin,
  monthGrid,
  monthKey,
  toIso,
} from '@/lib/calendar';
import { formatGermanDate, parseGermanDate } from '@/lib/profile-validation';
import { themed } from '@/theme';
import { showDate, t } from '@/i18n';

type Props = {
  label: string;
  value: string; // "TT.MM.JJJJ" oder ""
  onChange: (value: string) => void;
  error?: string;
};

export function CalendarField({ label, value, onChange, error }: Props) {
  const styles = useStyles();
  const { minIso, maxIso } = fightDateBounds(new Date());
  const selectedIso = parseGermanDate(value);
  const startIso = selectedIso && isWithin(selectedIso, minIso, maxIso) ? selectedIso : minIso;

  const shownDate = selectedIso ? showDate(selectedIso) : '';

  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => ({
    year: Number(startIso.slice(0, 4)),
    month0: Number(startIso.slice(5, 7)) - 1,
  }));

  const canPrev = monthKey(view.year, view.month0) > minIso.slice(0, 7);
  const canNext = monthKey(view.year, view.month0) < maxIso.slice(0, 7);
  const go = (delta: number) => setView(addMonths(view.year, view.month0, delta));

  const toggle = () => {
    if (!open) {
      // Beim Öffnen den Monat des gewählten Datums (bzw. morgen) zeigen.
      setView({ year: Number(startIso.slice(0, 4)), month0: Number(startIso.slice(5, 7)) - 1 });
    }
    setOpen(!open);
  };

  return (
    <View style={styles.field}>
      <FieldLabel label={label} />
      <Pressable
        onPress={toggle}
        role="button"
        aria-label={`${label}: ${shownDate || t('kein Datum gewählt')}`}
        aria-expanded={open}
        style={[styles.box, error ? styles.boxError : null]}
      >
        <Text style={value ? styles.value : styles.placeholder}>{shownDate || t('Datum wählen')}</Text>
        <Text style={styles.icon}>{open ? '▲' : '▼'}</Text>
      </Pressable>

      {open ? (
        <View style={styles.calendar}>
          <View style={styles.header}>
            <Pressable
              onPress={() => canPrev && go(-1)}
              role="button"
              aria-label={t('Vorheriger Monat')}
              aria-disabled={!canPrev}
              style={styles.navButton}
            >
              <Text style={[styles.navText, !canPrev && styles.disabledText]}>‹</Text>
            </Pressable>
            <Text style={styles.monthTitle}>
              {monthTitle(view.year, view.month0)}
            </Text>
            <Pressable
              onPress={() => canNext && go(1)}
              role="button"
              aria-label={t('Nächster Monat')}
              aria-disabled={!canNext}
              style={styles.navButton}
            >
              <Text style={[styles.navText, !canNext && styles.disabledText]}>›</Text>
            </Pressable>
          </View>

          <View style={styles.week}>
            {WEEKDAY_SHORT.map((d) => (
              <Text key={d} style={[styles.cell, styles.weekday]}>
                {t(d)}
              </Text>
            ))}
          </View>

          {monthGrid(view.year, view.month0).map((week, wi) => (
            <View key={wi} style={styles.week}>
              {week.map((day, di) => {
                if (day === null) return <View key={di} style={styles.cell} />;
                const iso = toIso(view.year, view.month0, day);
                const enabled = isWithin(iso, minIso, maxIso);
                const selected = iso === selectedIso;
                return (
                  <Pressable
                    key={di}
                    disabled={!enabled}
                    onPress={() => {
                      onChange(formatGermanDate(iso));
                      setOpen(false);
                    }}
                    role="button"
                    aria-label={showDate(iso)}
                    aria-disabled={!enabled}
                    aria-selected={selected}
                    style={styles.cell}
                  >
                    <View style={[styles.dayInner, selected && styles.daySelected]}>
                      <Text
                        style={[
                          styles.dayText,
                          !enabled && styles.disabledText,
                          selected && styles.daySelectedText,
                        ]}
                      >
                        {day}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
          <Text style={styles.hint}>{t('Wählbar ab morgen bis in {0} Jahren.', MAX_YEARS_AHEAD)}</Text>
        </View>
      ) : null}
      <ErrorText error={error} />
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  field: { gap: 6 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: colors.field,
    alignSelf: 'flex-start',
    minWidth: 180,
  },
  boxError: { borderColor: colors.error },
  value: { fontSize: 16, color: colors.text },
  placeholder: { fontSize: 16, color: colors.textFaint },
  icon: { fontSize: 12, color: colors.textMuted },
  calendar: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 8,
    backgroundColor: colors.field,
    maxWidth: 360,
    width: '100%',
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  navButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  navText: { fontSize: 28, color: colors.text, lineHeight: 32 },
  monthTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  week: { flexDirection: 'row' },
  cell: { flex: 1, height: 42, alignItems: 'center', justifyContent: 'center', textAlign: 'center' },
  weekday: { fontSize: 12, color: colors.textMuted, fontWeight: '600', lineHeight: 42 },
  dayInner: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  daySelected: { backgroundColor: colors.primary },
  dayText: { fontSize: 15, color: colors.text },
  daySelectedText: { color: colors.primaryText, fontWeight: '700' },
  disabledText: { color: colors.border },
  hint: { fontSize: 12, color: colors.textFaint, textAlign: 'center', marginTop: 4 },
}));
