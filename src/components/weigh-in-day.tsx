// Frage nach dem Tag des Wiegens – nur, wenn die Stunden allein ihn nicht eindeutig machen (z. B. 12 Std.).

import { ChoiceChips } from '@/components/form';
import { possibleWeighInDays } from '@/lib/calc/fight-dates';

const LABEL: Record<number, string> = { 0: 'Am Kampftag', 1: 'Am Tag davor', 2: '2 Tage davor', 3: '3 Tage davor' };

export function WeighInDayField({ hours, value, onChange, error }: { hours: string; value: string; onChange: (v: string) => void; error?: string }) {
  const h = Number(hours.trim().replace(',', '.'));
  const days = hours.trim() && Number.isFinite(h) && h >= 0 && h <= 72 ? possibleWeighInDays(h) : [];
  if (days.length < 2) return null;
  return (
    <ChoiceChips
      label="An welchem Tag ist das Wiegen?"
      options={days.map((d) => ({ value: String(d), label: LABEL[d] }))}
      value={value}
      onChange={onChange}
      error={error}
    />
  );
}
