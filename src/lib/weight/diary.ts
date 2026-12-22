// Gewichts-Tagebuch: Einträge, Wochenschnitt, Vergleich mit der geplanten Kurve und Anpassung der Kalorien.
// „Keine Resultate“ passt immer der Code an, nie die KI (Entscheidung Ole, 21.12.2026).

import { DIARY } from '@/config/diary-config';
import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import { fightDates, shiftIso } from '@/lib/calc/fight-dates';
import { nutritionWeek } from '@/lib/nutrition/day-targets';
import type { FighterProfile } from '@/types/profile';

import { addDays, clampAdjust, daysBetween, plannedCurve, progressBasis, startBasis, type WeightProgress } from './progress';
import { num, t } from '@/i18n';

export interface WeightEntry {
  date: string; // ISO, höchstens ein Eintrag pro Tag
  kg: number;
}

export interface WeightDiary {
  entries: WeightEntry[]; // nach Datum aufsteigend
  /** Startpunkt der geplanten Kurve. Neu, wenn sich Ziel, Kampfdatum oder das Gewicht im Formular ändert. */
  start: { iso: string; kg: number; key: string; formKg: number } | null;
  adjustKcal: number;
  adjustedAt: string | null;
}

export const emptyDiary = (): WeightDiary => ({ entries: [], start: null, adjustKcal: 0, adjustedAt: null });

const isIso = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
export const validKg = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= DIARY.minKg && n <= DIARY.maxKg;

/** Gespeicherte Daten prüfen – Kaputtes wird verworfen, nie übernommen. */
export function parseDiary(raw: unknown): WeightDiary {
  if (!raw || typeof raw !== 'object') return emptyDiary();
  const r = raw as Partial<WeightDiary>;
  const byDate = new Map<string, number>();
  for (const e of Array.isArray(r.entries) ? r.entries : []) if (isIso(e?.date) && validKg(e?.kg)) byDate.set(e.date, e.kg);
  const entries = [...byDate].map(([date, kg]) => ({ date, kg })).sort((a, b) => a.date.localeCompare(b.date));
  const s = r.start;
  const start = s && isIso(s.iso) && validKg(s.kg) && typeof s.key === 'string' && validKg(s.formKg) ? s : null;
  return {
    entries: entries.slice(-DIARY.maxEntries),
    start,
    adjustKcal: start && typeof r.adjustKcal === 'number' && Number.isFinite(r.adjustKcal) ? clampAdjust(r.adjustKcal) : 0,
    adjustedAt: isIso(r.adjustedAt) ? r.adjustedAt : null,
  };
}

/** Einträge von heute−from bis heute−to (Tage zurück, beide inklusive). */
const windowOf = (entries: WeightEntry[], todayIso: string, from: number, to: number) =>
  entries.filter((e) => e.date >= addDays(todayIso, -from) && e.date <= addDays(todayIso, -to));
const mean = (ns: number[]) => ns.reduce((a, b) => a + b, 0) / ns.length;

/** Schnitt der letzten 7 Tage (null = keine Einträge). */
export function weekAverage(entries: WeightEntry[], todayIso: string): number | null {
  const w = windowOf(entries, todayIso, 6, 0);
  return w.length ? mean(w.map((e) => e.kg)) : null;
}

/**
 * Gewicht für Berechnungen: Schnitt der letzten 7, sonst der letzten 14 Tage – aber nur mit genug Einträgen.
 * Ein einzelner Wert (z. B. abends gewogen) darf den Plan nicht umwerfen.
 */
export function stableAverage(entries: WeightEntry[], todayIso: string): number | null {
  for (const from of [6, 13]) {
    const w = windowOf(entries, todayIso, from, 0);
    if (w.length >= DIARY.minEntriesPerWeek) return mean(w.map((e) => e.kg));
  }
  return null;
}

const startKey = (p: FighterProfile) => JSON.stringify([p.currentWeightKg, p.targetWeightKg, p.fightDate, p.weighInHoursBeforeFight, p.weightCutWanted, ...(p.weighInDaysBeforeFight != null ? [p.weighInDaysBeforeFight] : [])]);

/** Startpunkt anlegen bzw. neu setzen, wenn sich die Angaben im Formular geändert haben. */
export function withStart(diary: WeightDiary, profile: FighterProfile, todayIso: string): WeightDiary {
  if (diary.entries.length === 0) return diary;
  const key = startKey(profile);
  if (diary.start?.key === key) return diary;
  const avg = weekAverage(diary.entries, todayIso);
  const formChanged = diary.start !== null && diary.start.formKg !== profile.currentWeightKg;
  const kg = formChanged ? profile.currentWeightKg : (avg ?? profile.currentWeightKg);
  return { ...diary, start: { iso: todayIso, kg: Math.round(kg * 10) / 10, key, formKg: profile.currentWeightKg }, adjustedAt: null };
}

/** Eintrag speichern (ein vorhandener am selben Tag wird ersetzt). */
export function addEntry(diary: WeightDiary, entry: WeightEntry): WeightDiary {
  const entries = [...diary.entries.filter((e) => e.date !== entry.date), entry].sort((a, b) => a.date.localeCompare(b.date));
  // Korrigiert der Nutzer den Wert vom Starttag, startet auch die Kurve beim richtigen Gewicht.
  const start = diary.start?.iso === entry.date ? { ...diary.start, kg: entry.kg } : diary.start;
  return { ...diary, start, entries: entries.slice(-DIARY.maxEntries) };
}

/** Eintrag löschen. War es der Starttag, wird der Startpunkt neu bestimmt. */
export const removeEntry = (diary: WeightDiary, date: string): WeightDiary => ({
  ...diary,
  start: diary.start?.iso === date ? null : diary.start,
  entries: diary.entries.filter((e) => e.date !== date),
});

/** Klingt der Wert nach einem Tippfehler? */
export function looksWrong(diary: WeightDiary, profile: FighterProfile, entry: WeightEntry): boolean {
  const near = weekAverage(diary.entries.filter((e) => e.date !== entry.date), entry.date) ?? diary.entries.at(-1)?.kg ?? profile.currentWeightKg;
  return Math.abs(entry.kg - near) / near > DIARY.askAboveShare;
}

/**
 * Gewicht zu Beginn der Kampfwoche: Schnitt der letzten Tage bis zum Beginn, sonst der erste Eintrag danach
 * (vor dem Wiegen). Bleibt danach fest, damit sich der Plan nicht täglich ändert.
 */
export function fightWeekStart(entries: WeightEntry[], profile: FighterProfile, todayIso: string): { iso: string; kg: number } | null {
  const dates = fightDates(profile);
  if (!dates || todayIso < dates.fightWeekStart) return null;
  const before = entries.filter((e) => e.date >= shiftIso(dates.fightWeekStart, -WL.fightWeekFood.startWindowDays) && e.date <= dates.fightWeekStart);
  if (before.length) return { iso: before[before.length - 1].date, kg: Math.round(mean(before.map((e) => e.kg)) * 10) / 10 };
  const later = entries.find((e) => e.date > dates.fightWeekStart && e.date < dates.weighIn && e.date <= todayIso);
  return later ? { iso: later.date, kg: later.kg } : null;
}

/** Werte für Berechnung und Server. null = kein Tagebuch (dann rechnet die App wie ohne). */
export function progressOf(diary: WeightDiary, profile: FighterProfile, todayIso: string): WeightProgress | null {
  if (profile.age < WL.minAgeForWeightLoss) return null;
  const d = withStart(diary, profile, todayIso);
  if (!d.start) return null;
  const avg = stableAverage(d.entries, todayIso);
  const fight = fightWeekStart(d.entries, profile, todayIso);
  // Ab dem Wiegen zählt der letzte Wert davor: Danach steigt das Gewicht durch Essen und Trinken.
  const weighIn = fightDates(profile)?.weighIn;
  const last = d.entries.filter((e) => e.date <= todayIso && (!weighIn || e.date < weighIn)).at(-1);
  return {
    startIso: d.start.iso,
    startKg: d.start.kg,
    avgKg: avg === null ? null : Math.round(avg * 10) / 10,
    adjustKcal: d.adjustKcal,
    ...(fight ? { fightWeek: fight } : {}),
    ...(fight && last ? { latest: { iso: last.date, kg: last.kg } } : {}),
  };
}

export type ReviewStatus =
  | 'zu-wenig-daten'
  | 'im-plan'
  | 'ueber-plan'
  | 'zu-langsam'
  | 'zu-schnell'
  | 'nicht-erreichbar'
  | 'ziel-erreicht'
  | 'halten'
  | 'kampfwoche';

export interface Review {
  status: ReviewStatus;
  text: string;
  /** Neue Anpassung insgesamt (kcal/Tag), falls sich etwas ändert. */
  newAdjustKcal: number | null;
  avgKg: number | null;
  plannedKg: number | null;
}

const kg1 = (n: number) => num(n, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const round10 = (n: number) => Math.round(n / 10) * 10;

/** Tagebuch auswerten. Ändert nichts – das macht applyReview. */
export function review(diary: WeightDiary, profile: FighterProfile, todayIso: string): Review {
  const avgKg = weekAverage(diary.entries, todayIso);
  const progress = progressOf(diary, profile, todayIso);
  const out = (status: ReviewStatus, text: string, plannedKg: number | null = null, newAdjustKcal: number | null = null): Review => ({
    status, text, newAdjustKcal, avgKg, plannedKg,
  });
  if (!progress || !diary.start) return out('zu-wenig-daten', t('Trage dein Gewicht ein, um zu starten.'));

  if (profile.fightDate && todayIso > profile.fightDate) {
    return out('kampfwoche', t('Dein Kampf ist vorbei. Trage unter „Kampfdatum hat sich geändert“ ein, wie es weitergeht.'));
  }
  const start = startBasis(profile, progress);
  const now = progressBasis(profile, progress, todayIso);
  if (profile.fightDate && todayIso >= now.dates.fightWeekStart) {
    return out('kampfwoche', t('In der Kampfwoche schwankt dein Gewicht vor allem durch Wasser. Die App passt deine Kalorien jetzt nicht mehr über das Tagebuch an.'));
  }
  const curve = plannedCurve(profile, start);
  const dayNow = daysBetween(progress.startIso, todayIso);
  const planned = start.targets ? curve.at(dayNow) : null;
  if (now.status === 'rejected') {
    return out('nicht-erreichbar', t('Von deinem jetzigen Gewicht aus ist dein Ziel nicht mehr sicher erreichbar. Die App kürzt dein Essen deshalb nicht weiter. Sprich früh mit deinem Trainer über eine höhere Klasse.'), planned);
  }

  const a = windowOf(diary.entries, todayIso, 6, 0);
  const b = windowOf(diary.entries, todayIso, 13, 7);
  const enough = a.length >= DIARY.minEntriesPerWeek && b.length >= DIARY.minEntriesPerWeek;
  const losing = start.mode === 'loss' && start.dietWeeksPlan.length > 0;
  if (!enough || dayNow < DIARY.reviewAfterDays) {
    return out('zu-wenig-daten', t('Die App beurteilt dein Tempo, sobald du 2 Wochen lang mindestens {0}-mal pro Woche einträgst. Einzelne Tage schwanken durch Wasser und Essen – das ist normal.', DIARY.minEntriesPerWeek), planned);
  }

  const dayOf = (w: WeightEntry[]) => mean(w.map((e) => daysBetween(progress.startIso, e.date)));
  const [dA, dB] = [dayOf(a), dayOf(b)];
  const [mA, mB] = [mean(a.map((e) => e.kg)), mean(b.map((e) => e.kg))];
  const perWeek = (delta: number) => (delta / (dA - dB)) * 7;
  const lossRate = perWeek(mB - mA);
  const sinceAdjust = diary.adjustedAt ? daysBetween(diary.adjustedAt, todayIso) : Infinity;

  // 1) Zu schnell: mehr essen.
  const maxRate = (now.limit.chronic.maxWeeklyPercent / 100) * mB;
  if (lossRate > maxRate + DIARY.rateNoiseKg) {
    const text = t('Du nimmst zu schnell ab (etwa {0} kg pro Woche, sicher sind höchstens {1} kg).', kg1(lossRate), kg1(maxRate));
    const step = Math.min(DIARY.maxRaiseStepKcal, Math.max(50, round10(((lossRate - maxRate) * WL.kcalPerKg) / 7)));
    const next = clampAdjust(diary.adjustKcal + step);
    if (sinceAdjust < DIARY.waitAfterRaiseDays) return out('zu-schnell', t('{0} Dein Essen wurde gerade erst angepasst. Halte dich daran und beobachte es weiter.', text), planned);
    if (next === diary.adjustKcal) return out('zu-schnell', t('{0} Die App hat dein Essen schon so weit wie möglich erhöht. Lass das bitte ärztlich abklären.', text), planned);
    return out('zu-schnell', t('{0} Du bekommst ab jetzt {1} kcal mehr pro Tag.', text, next - diary.adjustKcal), planned, next);
  }

  if (!losing) return out('halten', t('Dein Plan ist Gewicht halten. Kleine Schwankungen sind normal.'), planned);
  if (mA <= curve.dietEndKg + 0.05) return out('ziel-erreicht', t('Du hast dein Diät-Ziel erreicht. Ab jetzt heißt es: Gewicht halten.'), planned);

  // 2) Über der Kurve?
  const tol = DIARY.toleranceShare * progress.startKg;
  const [devA, devB] = [mA - curve.at(dA), mB - curve.at(dB)];
  if (devA <= tol) return out('im-plan', t('Du bist im Plan. Weiter so!'), planned);

  const shortfall = perWeek(curve.at(dB) - curve.at(dA)) - lossRate;
  if (devB <= tol || shortfall <= DIARY.rateNoiseKg) {
    return out('ueber-plan', t('Du liegst etwas über der Kurve. Das ist noch kein Grund, weniger zu essen. Mach weiter wie bisher.'), planned);
  }
  if (sinceAdjust < DIARY.reviewAfterDays) {
    return out('ueber-plan', t('Dein Essen wurde erst vor Kurzem angepasst. Gib deinem Körper 2 Wochen Zeit, bevor die App wieder etwas ändert.'), planned);
  }
  const slow = t('Du nimmst seit 2 Wochen langsamer ab als geplant.');
  const step = Math.min(DIARY.maxLowerStepKcal, Math.max(50, round10((shortfall * WL.kcalPerKg) / 7)));
  const next = clampAdjust(diary.adjustKcal - step);
  const kcalWith = (adjustKcal: number) =>
    nutritionWeek(profile, progressBasis(profile, { ...progress, adjustKcal }, todayIso))?.days.reduce((s, d) => s + d.targets.kcal, 0) ?? 0;
  const lessPerDay = Math.round((kcalWith(diary.adjustKcal) - kcalWith(next)) / 7);
  if (next === diary.adjustKcal || lessPerDay < 10) {
    return out('zu-langsam', t('{0} Noch weniger Essen wäre aber nicht sicher. Prüfe, ob du die Mengen genau abwiegst und auch Getränke und Snacks mitzählst. Sprich mit deinem Trainer über eine höhere Klasse, wenn es dabei bleibt.', slow), planned);
  }
  return out('zu-langsam', t('{0} Du bekommst ab jetzt im Schnitt {1} kcal weniger pro Tag.', slow, lessPerDay), planned, next);
}

/** Startpunkt setzen, auswerten und eine nötige Anpassung übernehmen. */
export function applyReview(diary: WeightDiary, profile: FighterProfile, todayIso: string): { diary: WeightDiary; review: Review } {
  const d = withStart(diary, profile, todayIso);
  const r = review(d, profile, todayIso);
  return { diary: r.newAdjustKcal === null ? d : { ...d, adjustKcal: r.newAdjustKcal, adjustedAt: todayIso }, review: r };
}
