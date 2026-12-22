// Uhrzeit-Auswahl im Stil des iPhone-Weckers: zwei Drehräder (Stunden : Minuten).
// Eigene Komponente aus Standard-Bausteinen – sieht auf iPhone, Android und im Browser gleich aus.

import * as Haptics from 'expo-haptics';
import { useRef, useState, type ComponentRef } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { Button, ErrorText, FieldLabel } from '@/components/form';
import {
  HOURS,
  MINUTES,
  WHEEL_ITEM_HEIGHT as H,
  WHEEL_VISIBLE_ROWS,
  indexFromOffset,
  indexesToTime,
  opacityForDistance,
  timeToIndexes,
} from '@/lib/time-wheel';
import { themed } from '@/theme';
import { t } from '@/i18n';

const PAD_ROWS = (WHEEL_VISIBLE_ROWS - 1) / 2; // leere Zeilen über/unter der Liste

function tick() {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
}

function WheelColumn({
  label,
  values,
  index,
  onChange,
}: {
  label: string;
  values: string[];
  index: number;
  onChange: (index: number) => void;
}) {
  const styles = useStyles();
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const [offset, setOffset] = useState(index * H);
  const centerIndex = useRef(index);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const positioned = useRef(false);

  const scrollToIndex = (i: number, animated: boolean) => ref.current?.scrollTo({ y: i * H, animated });

  // Wenn das Rad zur Ruhe kommt: genau auf eine Zahl einrasten und Wert übernehmen.
  const settle = (y: number) => {
    const i = indexFromOffset(y, values.length);
    if (Math.abs(y - i * H) > 0.5) scrollToIndex(i, true);
    onChange(i);
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    setOffset(y);
    const i = indexFromOffset(y, values.length);
    if (i !== centerIndex.current) {
      centerIndex.current = i;
      tick();
    }
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => settle(y), 120);
  };

  return (
    <View style={styles.column} aria-label={label}>
      <ScrollView
        ref={ref}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={H}
        decelerationRate="fast"
        scrollEventThrottle={16}
        onScroll={onScroll}
        contentOffset={{ x: 0, y: index * H }}
        onLayout={() => {
          if (!positioned.current) {
            positioned.current = true;
            scrollToIndex(index, false);
          }
        }}
        contentContainerStyle={{ paddingVertical: PAD_ROWS * H }}
      >
        {values.map((v, i) => {
          const distance = i - offset / H;
          const centered = Math.abs(distance) < 0.5;
          return (
            <Pressable
              key={v}
              onPress={() => scrollToIndex(i, true)}
              aria-label={`${label} ${v}`}
              aria-selected={centered}
              style={styles.item}
            >
              <Text style={[styles.itemText, centered && styles.itemTextCentered, { opacity: opacityForDistance(distance) }]}>
                {v}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

type Props = {
  label: string;
  value: string; // "HH:MM" oder ""
  onChange: (value: string) => void;
  error?: string;
  /** Freiwilliges Feld: zeigt „(optional)“ und lässt sich wieder leeren. */
  optional?: boolean;
  hint?: string;
};

export function TimeWheelField({ label, value, onChange, error, optional, hint }: Props) {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(() => timeToIndexes(value));
  // Nach „Uhrzeit entfernen“ kann ein noch auslaufendes Rad seinen Wert melden – der zählt dann nicht mehr.
  const removed = useRef(false);

  const toggle = () => {
    if (!open) {
      removed.current = false;
      setSel(timeToIndexes(value));
    }
    setOpen(!open);
  };

  const update = (patch: Partial<typeof sel>) => {
    if (removed.current) return;
    const next = { ...sel, ...patch };
    setSel(next);
    onChange(indexesToTime(next.hourIndex, next.minuteIndex));
  };

  return (
    <View style={styles.field}>
      <FieldLabel label={label} optional={optional} />
      <Pressable
        onPress={toggle}
        role="button"
        aria-label={`${label}: ${value || t('keine Uhrzeit gewählt')}`}
        aria-expanded={open}
        style={[styles.box, error ? styles.boxError : null]}
      >
        <Text style={value ? styles.value : styles.placeholder}>{value || t('Uhrzeit wählen')}</Text>
        <Text style={styles.icon}>{open ? '▲' : '▼'}</Text>
      </Pressable>

      {open ? (
        <View style={styles.panel}>
          <View style={styles.wheels}>
            <View style={styles.highlight} pointerEvents="none" />
            <WheelColumn
              label={t('Stunden')}
              values={HOURS}
              index={sel.hourIndex}
              onChange={(hourIndex) => update({ hourIndex })}
            />
            <Text style={styles.colon}>:</Text>
            <WheelColumn
              label={t('Minuten')}
              values={MINUTES}
              index={sel.minuteIndex}
              onChange={(minuteIndex) => update({ minuteIndex })}
            />
          </View>
          <Button
            title={t('Fertig')}
            variant="secondary"
            onPress={() => {
              onChange(indexesToTime(sel.hourIndex, sel.minuteIndex));
              setOpen(false);
            }}
          />
          {optional && value ? (
            <Button
              title={t('Uhrzeit entfernen')}
              variant="secondary"
              onPress={() => {
                removed.current = true;
                onChange('');
                setOpen(false);
              }}
            />
          ) : null}
        </View>
      ) : null}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <ErrorText error={error} />
    </View>
  );
}

const useStyles = themed((colors) => StyleSheet.create({
  field: { gap: 6 },
  hint: { fontSize: 12, color: colors.textFaint, lineHeight: 17 },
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
    minWidth: 140,
  },
  boxError: { borderColor: colors.error },
  value: { fontSize: 16, color: colors.text },
  placeholder: { fontSize: 16, color: colors.textFaint },
  icon: { fontSize: 12, color: colors.textMuted },
  panel: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    gap: 12,
    backgroundColor: colors.field,
    alignSelf: 'flex-start',
    minWidth: 240,
  },
  wheels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: WHEEL_VISIBLE_ROWS * H,
  },
  highlight: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: PAD_ROWS * H,
    height: H,
    borderRadius: 8,
    backgroundColor: colors.cardInset,
  },
  column: { width: 72, height: WHEEL_VISIBLE_ROWS * H },
  item: { height: H, alignItems: 'center', justifyContent: 'center' },
  itemText: { fontSize: 22, color: colors.text, fontVariant: ['tabular-nums'] },
  itemTextCentered: { fontWeight: '600' },
  colon: { fontSize: 22, fontWeight: '600', color: colors.text, marginHorizontal: 4, marginBottom: 2 },
}));
