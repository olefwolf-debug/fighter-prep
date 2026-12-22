// Baut aus gespeicherten Plänen ein Dokument (HTML) für PDF und Druck. Reine Funktionen, keine KI, kein Server.
// Das PDF ist zum Weitergeben gedacht: Körpergewicht, Tagebuch, Beschwerden und Wünsche kommen bewusst nicht hinein.

import { phaseColor } from '@/config/phase-colors';
import { FOOD_BY_ID } from '@/data/foods';
import { DISCLAIMER_TEXT } from '@/config/disclaimer';
import { localIsoDate } from '@/lib/calendar';
import type { NutritionWeek } from '@/lib/nutrition/day-targets';
import { DAY_TYPE_LABEL } from '@/lib/nutrition/day-targets';
import { QUICK_CARBS_NOTE, dietHints } from '@/lib/nutrition/diet-hints';
import type { NutritionMeal, NutritionPlan } from '@/lib/nutrition/plan-schema';
import { CONFLICT_NOTE, buildShoppingList, type ShoppingItem } from '@/lib/nutrition/shopping-list';
import { dayTotals, isQuickCarbs, mealTotals, microShortfalls } from '@/lib/nutrition/validate-plan';
import type { StoredTrainingPlan } from '@/lib/storage';
import type { Exercise } from '@/data/exercises';
import { exerciseDisplay } from '@/lib/training/exercise-dose';
import { fightDays, phaseDurationLabel, weekMarkers, type TrainingPhase } from '@/lib/training/phases';
import { isLegacyExercise, type DisplaySession } from '@/lib/training/plan-schema';
import { SESSION_KIND_LABEL } from '@/lib/training/session-kinds';
import { lightColors as c } from '@/theme';
import { WEEKDAYS, type FighterProfile, type TrainingSession } from '@/types/profile';
import { lang, showDate, t } from '@/i18n';

/** Texte von KI und Nutzer dürfen im Dokument nie als HTML wirken. */
export const esc = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const r = (n: number) => Math.round(n);
const p = (text: string, cls = '') => `<p${cls ? ` class="${cls}"` : ''}>${esc(text)}</p>`;
const list = (items: string[]) => (items.length ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '');

const CSS = `
@page { size: A4; margin: 14mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: -apple-system, Roboto, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 11px; line-height: 1.4; color: ${c.text}; background: #fff; }
header { border-bottom: 2px solid ${c.primary}; padding-bottom: 8px; margin-bottom: 14px; }
.brand { font-weight: 800; letter-spacing: 1px; color: ${c.primary}; }
h1 { font-size: 24px; line-height: 1.15; margin: 2px 0; }
h2 { font-size: 16px; margin: 18px 0 4px; break-after: avoid; page-break-after: avoid; }
h3 { font-size: 12px; margin: 0 0 2px; }
p { margin: 0 0 4px; }
ul { margin: 2px 0 6px; padding-left: 16px; }
.muted { color: ${c.textMuted}; }
.new-page { break-before: page; page-break-before: always; }
.row { display: flex; gap: 10px; padding: 6px 0; border-top: 1px solid ${c.line}; }
.day { width: 28px; flex-shrink: 0; font-weight: 700; }
.items { flex: 1; min-width: 0; }
.keep, .item { break-inside: avoid; page-break-inside: avoid; }
.item { border-radius: 4px; padding: 5px 8px; margin-bottom: 4px; overflow-wrap: anywhere; }
.own { border: 1px solid ${c.text}; }
.extra { border: 1px solid ${c.line}; border-left: 4px solid ${c.primary}; }
.ex { display: flex; justify-content: space-between; gap: 10px; }
.ex span:last-child { text-align: right; color: ${c.textMuted}; }
.box { border: 1px solid ${c.warnBorder}; background: ${c.warnBg}; color: ${c.warnText}; border-radius: 4px; padding: 7px 9px; margin: 8px 0; break-inside: avoid; page-break-inside: avoid; }
.cols { column-count: 2; column-gap: 20px; }
.check { display: inline-block; width: 10px; height: 10px; border: 1px solid ${c.text}; border-radius: 2px; margin-right: 6px; }
.line { padding: 2px 0; }
`;

function page(title: string, subtitle: string[], body: string): string {
  return `<!DOCTYPE html>
<html lang="${lang()}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><style>${CSS}</style></head>
<body><header><div class="brand">FIGHTER PREP</div><h1>${esc(title)}</h1>${subtitle.map((s) => p(s, 'muted')).join('')}</header>
${body}
<div class="box"><h3>${esc(t('Wichtiger Hinweis'))}</h3>${p(t(DISCLAIMER_TEXT))}${p(t('Nur für dich erstellt: Für andere Personen passt dieser Plan nicht.'))}</div>
</body></html>`;
}

const created = (iso: string) => t('Erstellt am {0}', showDate(localIsoDate(new Date(iso))));

// ---------- Trainingsplan ----------

const ownSession = (s: TrainingSession) =>
  `<div class="item own">${esc(`${t('Dein Training · {0} Uhr · {1} Min. · Intensität {2}', s.startTime, s.durationMin, s.intensity)}${s.type ? ` · ${s.type}` : ''}`)}</div>`;

function extraSession(s: DisplaySession): string {
  const meta = `${s.startTime ? `${t('{0} Uhr', s.startTime)} · ` : ''}${t(SESSION_KIND_LABEL[s.kind] ?? s.kind)} · ${t('{0} Min. · Intensität {1}', s.durationMin, s.intensity)}`;
  const exercises = s.exercises
    .map((e) => {
      const d = isLegacyExercise(e) ? { name: e.name, dose: e.dose } : exerciseDisplay(e);
      return `<div class="ex"><span>${esc(t(d.name))}</span><span>${esc(d.dose)}</span></div>`;
    })
    .join('');
  return `<div class="item extra"><h3>${esc(t(s.title))}</h3>${p(meta, 'muted')}${exercises}${s.note ? p(s.note, 'muted') : ''}</div>`;
}

/** Kampfwoche in der Reihenfolge, in der sie abläuft (Wiegen und Kampf zuletzt); sonst Montag bis Sonntag. */
function phaseWeekdays(phase: TrainingPhase) {
  if (phase.key !== 'taper') return WEEKDAYS;
  const first = (new Date(`${phase.startIso}T00:00:00Z`).getUTCDay() + 6) % 7;
  return [...WEEKDAYS.slice(first), ...WEEKDAYS.slice(0, first)];
}

export function trainingPlanHtml(stored: StoredTrainingPlan): string {
  const { plan, phases, profile } = stored;
  const fight = fightDays(profile);
  const used = new Map<string, Exercise>();

  const sections = phases
    .map((phase) => {
      const phasePlan = plan.phases.find((x) => x.phase === phase.key);
      if (!phasePlan) return '';
      const days = phaseWeekdays(phase).map((d) => {
        const extra = phasePlan.sessions.filter((s) => s.day === d.value);
        for (const s of extra) {
          for (const e of s.exercises) {
            const exercise = isLegacyExercise(e) ? undefined : exerciseDisplay(e).exercise;
            if (exercise) used.set(exercise.id, exercise);
          }
        }
        const items = [
          ...weekMarkers(phase.key, d.value, fight).map((m) => `<div class="item"><strong>${esc(m)}</strong></div>`),
          ...profile.trainingSessions.filter((s) => s.day === d.value).map(ownSession),
          ...extra.map(extraSession),
        ];
        return `<div class="row"><div class="day">${esc(t(d.label))}</div><div class="items">${items.join('') || p(t('Ruhetag'), 'muted')}</div></div>`;
      }).join('');
      return `<section><h2 style="color:${phaseColor(phase.key)}">${esc(t(phase.name))}</h2>${p(`${showDate(phase.startIso)} – ${showDate(phase.endIso)} · ${phaseDurationLabel(phase)}`, 'muted')}<p><strong>${esc(t(phasePlan.focus))}</strong></p>${p(t(phasePlan.explanation))}${days}</section>`;
    })
    .join('');

  const guide = [...used.values()]
    .map((e) => `<div class="keep"><h3>${esc(t(e.name_de))}</h3>${p(t(e.ausfuehrung))}${list(e.technik.map((cue) => t(cue)))}</div>`)
    .join('');

  return page(
    t('Trainingsplan'),
    [profile.fightDate ? `${t(profile.sport)} · ${t('Kampf am {0}', showDate(profile.fightDate))}` : t(profile.sport), created(stored.createdAt)],
    `${p(t('Bei Schmerzen Training abbrechen.'))}${sections}${plan.generalTips.length ? `<h2>${esc(t('Tipps'))}</h2>${list(plan.generalTips.map((x) => t(x)))}` : ''}${guide ? `<h2 class="new-page">${esc(t('So gehen die Übungen'))}</h2><div class="cols">${guide}</div>` : ''}`,
  );
}

// ---------- Einkaufszettel ----------

function shoppingHtml(plan: NutritionPlan, profile: FighterProfile, checked: string[]): string {
  const shopping = buildShoppingList(plan, profile);
  const item = (i: ShoppingItem) =>
    `<div class="line keep"><span class="check"${checked.includes(i.id) ? ` style="background:${c.primary}"` : ''}></span>${esc(t(i.name))} · <strong>${esc(i.amount)}</strong>${i.hints.length ? `<br><span class="muted">${esc(i.hints.join(' · '))}</span>` : ''}</div>`;
  const conflicts = shopping.conflicts.length
    ? `<div class="box"><h3>${esc(t('Nicht kaufen'))}</h3>${list(shopping.conflicts.map((x) => `${t(x.name)} (${x.conflict})`))}${p(t(CONFLICT_NOTE))}</div>`
    : '';
  return `${conflicts}<div class="cols">${shopping.aisles.map((a) => `<h2>${esc(t(a.label))}</h2>${a.items.map(item).join('')}`).join('')}</div>${shopping.notes.filter((n) => n !== t(CONFLICT_NOTE)).map((n) => p(n, 'muted')).join('')}`;
}

export function shoppingListHtml(plan: NutritionPlan, profile: FighterProfile, createdAt: string, checked: string[] = []): string {
  return page(t('Einkaufszettel'), [created(createdAt)], shoppingHtml(plan, profile, checked));
}

// ---------- Ernährungsplan ----------

function mealHtml(meal: NutritionMeal): string {
  const sum = mealTotals(meal);
  const food = meal.zutaten.map((z) => `${z.gramm} g ${t(FOOD_BY_ID.get(z.food_id)?.name ?? z.food_id)}`).join(', ');
  return `<div class="item extra"><h3>${esc(`${t(meal.name)} · ${meal.zeitpunkt}`)}</h3><p><strong>${esc(meal.gericht)}</strong></p>${p(food)}${p(meal.zubereitung, 'muted')}${isQuickCarbs(meal) ? p(t(QUICK_CARBS_NOTE)) : ''}${p(t('{0} kcal · Eiweiß {1} g · KH {2} g · Fett {3} g', r(sum.kcal), r(sum.protein), r(sum.kh), r(sum.fett)), 'muted')}</div>`;
}

/** plan und week: so, wie der Bildschirm „Essen“ sie zeigt (Mengen schon an diese Woche angepasst). */
export function nutritionPlanHtml(plan: NutritionPlan, week: NutritionWeek, profile: FighterProfile, createdAt: string): string {
  const days = WEEKDAYS.map((w) => {
    const day = plan.tage.find((x) => x.tag === w.value);
    if (!day) return '';
    const target = week.days.find((x) => x.day === w.value);
    const sum = dayTotals(day.mahlzeiten);
    return `<section><h2>${esc(`${t(w.label)}${target ? ` · ${t(DAY_TYPE_LABEL[target.type])}` : ''}`)}</h2>${p(t('Plan: {0} kcal · Eiweiß {1} g · KH {2} g · Fett {3} g', r(sum.kcal), r(sum.protein), r(sum.kh), r(sum.fett)), 'muted')}${day.mahlzeiten.map(mealHtml).join('')}</section>`;
  }).join('');
  const short = microShortfalls(plan, profile);
  const hints = [...dietHints(profile), ...(short.length ? [t('{0} Lass den Plan über „Anpassen“ neu erstellen oder klär das mit einer Ernährungsfachkraft.', short.join(' '))] : [])];
  return page(
    t('Ernährungsplan'),
    [created(createdAt)],
    `${hints.length ? `<div class="box">${hints.map((h) => p(h)).join('')}</div>` : ''}${days}${plan.tipps.length ? `<h2>${esc(t('Tipps'))}</h2>${list(plan.tipps.map((x) => t(x)))}` : ''}${p(t('Bei Erkrankungen oder Essstörungen bitte ärztlich oder ernährungsfachlich beraten lassen.'))}${profile.nutrition.shoppingList ? `<h2 class="new-page">${esc(t('Einkaufszettel'))}</h2>${shoppingHtml(plan, profile, [])}` : ''}`,
  );
}

/** Dateiname ohne Leer- und Sonderzeichen, z. B. „Fighter-Prep-Trainingsplan.pdf“. */
export const pdfName = (title: string): string =>
  `Fighter-Prep-${title.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-')}.pdf`;
