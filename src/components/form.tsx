// Wiederverwendbare Formular-Bausteine: Abschnitt, Textfeld, Auswahl-Chips, Ja/Nein, Knöpfe.

import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { charCount } from '@/lib/free-text';
import { themed, useColors } from '@/theme';
import { t } from '@/i18n';

export function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

export function FieldLabel({ label, optional }: { label: string; optional?: boolean }) {
  const styles = useStyles();
  return (
    <Text style={styles.label}>
      {label}
      {optional ? <Text style={styles.optional}>{` (${t('optional')})`}</Text> : null}
    </Text>
  );
}

export function ErrorText({ error }: { error?: string }) {
  const styles = useStyles();
  if (!error) return null;
  return <Text style={styles.error}>{error}</Text>;
}

type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  optional?: boolean;
  suffix?: string;
  placeholder?: string;
  inputMode?: TextInputProps['inputMode'];
  multiline?: boolean;
  width?: number;
  /** Höchstzahl Zeichen – mehr lässt sich nicht eintippen. */
  maxLength?: number;
  /** Kleiner Hilfetext unter dem Feld. */
  hint?: string;
  /** Zeichenzähler „123 / 500“ anzeigen (braucht maxLength). */
  counter?: boolean;
  /** Feld nur anzeigen, nicht bearbeiten. */
  readOnly?: boolean;
};

export function TextField({
  label,
  value,
  onChangeText,
  error,
  optional,
  suffix,
  placeholder,
  inputMode,
  multiline,
  width,
  maxLength,
  hint,
  counter,
  readOnly,
}: TextFieldProps) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <View style={[styles.field, width ? { width } : null]}>
      <FieldLabel label={label} optional={optional} />
      <View style={styles.inputRow}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textFaint}
          inputMode={inputMode}
          multiline={multiline}
          maxLength={maxLength}
          editable={!readOnly}
          aria-label={label}
          style={[
            styles.input,
            multiline && styles.inputMultiline,
            error ? styles.inputError : null,
            readOnly ? styles.inputReadOnly : null,
          ]}
        />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
      </View>
      {counter && maxLength ? (
        <Text style={styles.counter}>{t('{0} / {1} Zeichen', charCount(value), maxLength)}</Text>
      ) : null}
      {hint ? <Text style={styles.fieldHint}>{hint}</Text> : null}
      <ErrorText error={error} />
    </View>
  );
}

type ChipOption<T> = { value: T; label: string };

/** Merkt sich, ob die Maus über einem Element ist (nur im Browser relevant, am Handy immer false). */
function useHover() {
  const [hovered, setHovered] = useState(false);
  return { hovered, onHoverIn: () => setHovered(true), onHoverOut: () => setHovered(false) };
}

export function Chip({
  label,
  active,
  onPress,
  accent,
  compact,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  /** Optionale Rahmenfarbe (z. B. Phasenfarbe). */
  accent?: string;
  /** Etwas schmaler (für Zeilen mit zusätzlichem Button). */
  compact?: boolean;
}) {
  const styles = useStyles();
  const { hovered, onHoverIn, onHoverOut } = useHover();
  return (
    <Pressable
      onPress={onPress}
      onHoverIn={onHoverIn}
      onHoverOut={onHoverOut}
      role="button"
      aria-pressed={active}
      style={[
        styles.chip,
        active && styles.chipActive,
        hovered && !active && styles.chipHover,
        accent ? { borderColor: accent, borderWidth: 1.5 } : null,
        compact ? styles.chipCompact : null,
      ]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{t(label)}</Text>
    </Pressable>
  );
}

/** Einfachauswahl: genau eine Option. */
export function ChoiceChips<T extends string | number | boolean>({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label?: string;
  options: ChipOption<T>[];
  value: T | null | '';
  onChange: (value: T) => void;
  error?: string;
}) {
  const styles = useStyles();
  return (
    <View style={styles.field}>
      {label ? <FieldLabel label={label} /> : null}
      <View style={styles.chipRow}>
        {options.map((o) => (
          <Chip key={String(o.value)} label={o.label} active={value === o.value} onPress={() => onChange(o.value)} />
        ))}
      </View>
      <ErrorText error={error} />
    </View>
  );
}

/** Mehrfachauswahl: beliebig viele Optionen. */
export function MultiChips({
  label,
  options,
  values,
  onChange,
  optional,
}: {
  label: string;
  options: string[];
  values: string[];
  onChange: (values: string[]) => void;
  optional?: boolean;
}) {
  const styles = useStyles();
  const toggle = (option: string) =>
    onChange(values.includes(option) ? values.filter((v) => v !== option) : [...values, option]);
  return (
    <View style={styles.field}>
      <FieldLabel label={label} optional={optional} />
      <View style={styles.chipRow}>
        {options.map((o) => (
          <Chip key={o} label={o} active={values.includes(o)} onPress={() => toggle(o)} />
        ))}
      </View>
    </View>
  );
}

export function YesNo({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: boolean | null;
  onChange: (value: boolean) => void;
  error?: string;
}) {
  return (
    <ChoiceChips
      label={label}
      options={[
        { value: true, label: t('Ja') },
        { value: false, label: t('Nein') },
      ]}
      value={value}
      onChange={onChange}
      error={error}
    />
  );
}

/** Ankreuzfeld (z. B. „Ich habe noch kein Kampfdatum“). */
export function Checkbox({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  error?: string;
}) {
  const styles = useStyles();
  return (
    <View style={styles.field}>
      <Pressable
        onPress={() => onChange(!value)}
        role="checkbox"
        aria-checked={value}
        aria-label={label}
        style={styles.checkRow}
        hitSlop={6}
      >
        <View style={[styles.checkBox, value && styles.checkBoxOn]}>
          {value ? <Text style={styles.checkMark}>✓</Text> : null}
        </View>
        <Text style={styles.checkLabel}>{label}</Text>
      </Pressable>
      <ErrorText error={error} />
    </View>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}) {
  const styles = useStyles();
  const { hovered, onHoverIn, onHoverOut } = useHover();
  return (
    <Pressable
      onPress={onPress}
      onHoverIn={onHoverIn}
      onHoverOut={onHoverOut}
      disabled={disabled}
      role="button"
      aria-disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'danger' && styles.buttonDanger,
        (hovered || pressed) && { opacity: 0.85 },
        disabled && { opacity: 0.5 },
      ]}
    >
      <Text style={[styles.buttonText, variant === 'secondary' && styles.buttonTextSecondary]}>{title}</Text>
    </Pressable>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  counter: { fontSize: 12, color: colors.textFaint, textAlign: 'right' },
  inputReadOnly: { backgroundColor: colors.cardInset, color: colors.textMuted },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkMark: { color: colors.primaryText, fontWeight: '800', fontSize: 14, lineHeight: 16 },
  checkLabel: { fontSize: 15, color: colors.text, flexShrink: 1 },
  buttonDanger: { backgroundColor: colors.error },
  fieldHint: { fontSize: 12, color: colors.textFaint, lineHeight: 17 },
  section: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 20,
    paddingBottom: 4,
    gap: 6,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  sectionBody: { gap: 14, marginTop: 8 },
  hint: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  optional: { fontWeight: '400', color: colors.textFaint },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.field,
    minWidth: 0,
  },
  inputMultiline: { minHeight: 72, textAlignVertical: 'top' },
  inputError: { borderColor: colors.error },
  suffix: { fontSize: 15, color: colors.textMuted },
  error: { fontSize: 14, color: colors.error },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.field,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipHover: { borderColor: colors.text },
  chipCompact: { paddingHorizontal: 11 },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, color: colors.text },
  chipTextActive: { color: colors.primaryText, fontWeight: '600' },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  buttonSecondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  buttonText: { color: colors.primaryText, fontSize: 16, fontWeight: '700' },
  buttonTextSecondary: { color: colors.text },
}));
