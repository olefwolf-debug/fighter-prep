// Skala auf der Übersicht: Bereich und Striche für Gewicht, Start und Ziel.

export interface WeightScale {
  min: number;
  max: number;
  ticks: { kg: number; major: boolean }[];
  /** Lage eines Gewichts auf der Skala, 0 bis 1. */
  at: (kg: number) => number;
}

/** Kleinster Abstand der Striche, bei dem höchstens 40 Striche entstehen; jeder fünfte bzw. zehnte ist lang. */
const STEPS = [
  { step: 0.1, major: 10 },
  { step: 0.2, major: 5 },
  { step: 0.5, major: 10 },
  { step: 1, major: 5 },
  { step: 2, major: 5 },
];

export function weightScale(nowKg: number, startKg: number, targetKg: number): WeightScale {
  // Genau von Ziel bis Start (bzw. heute), damit die Beschriftung an den Enden stimmt.
  const min = Math.min(nowKg, startKg, targetKg);
  const max = Math.max(min + 1, nowKg, startKg, targetKg);
  const { step, major } = STEPS.find((s) => (max - min) / s.step <= 40) ?? STEPS[STEPS.length - 1];
  const first = Math.ceil(min / step - 1e-9);
  const last = Math.floor(max / step + 1e-9);
  const ticks = Array.from({ length: last - first + 1 }, (_, i) => ({ kg: Math.round((first + i) * step * 10) / 10, major: (first + i) % major === 0 }));
  return { min, max, ticks, at: (kg) => Math.max(0, Math.min(1, (kg - min) / (max - min))) };
}
