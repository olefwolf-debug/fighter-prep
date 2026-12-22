import { FOOD_BY_ID } from '@/data/foods';
import { LANGS, setLang, t } from '@/i18n';
import { demoProfile, demoTrainingPlan } from '@/lib/demo';
import { examplePlan } from '@/lib/nutrition/example-plan';
import { weekTargets } from '@/lib/nutrition/week-targets';
import { esc, nutritionPlanHtml, pdfName, shoppingListHtml, trainingPlanHtml } from '@/lib/share/plan-html';
import type { StoredTrainingPlan } from '@/lib/storage';

const now = new Date(2026, 11, 22, 12);
const TODAY = '2026-12-22';
const CREATED = now.toISOString();

function setup() {
  const { profile } = demoProfile(now);
  const training: StoredTrainingPlan = { ...demoTrainingPlan(profile, TODAY), profile, createdAt: CREATED };
  const week = weekTargets(profile, TODAY, training.plan, null)!.week;
  return { profile, training, week, plan: examplePlan(profile, week) };
}

afterEach(() => setLang('de'));

describe('PDF', () => {
  it('Trainingsplan: alle Phasen, Übungen mit Dosierung, eigenes Training, Wiegen und Kampftag', () => {
    const { training } = setup();
    const html = trainingPlanHtml(training);
    for (const p of training.phases) expect(html).toContain(esc(p.name));
    expect(html).toContain('Sparring');
    expect(html).toContain('Wiegen (15.03.)');
    expect(html).toContain('Kampftag (16.03.)');
    // Kampfwoche in zeitlicher Reihenfolge: erst Training (Mi), dann Wiegen (Mo), zuletzt der Kampf (Di).
    const week = html.slice(html.indexOf('Kampfwoche'));
    expect(week.indexOf('Sparring')).toBeLessThan(week.indexOf('Wiegen (15.03.)'));
    expect(week.indexOf('Wiegen (15.03.)')).toBeLessThan(week.indexOf('Kampftag (16.03.)'));
    expect(html).toContain('So gehen die Übungen');
    expect(html).not.toContain('Unbekannte Übung');
  });

  it('Ernährungsplan: jeder Tag, jede Mahlzeit und jede Zutat; Einkaufszettel nur, wenn gewünscht', () => {
    const { profile, week, plan } = setup();
    const html = nutritionPlanHtml(plan, week, profile, CREATED);
    for (const day of plan.tage) {
      for (const m of day.mahlzeiten) {
        expect(html).toContain(esc(m.gericht));
        for (const z of m.zutaten) expect(html).toContain(esc(`${z.gramm} g ${FOOD_BY_ID.get(z.food_id)!.name}`));
      }
    }
    const withList = (shoppingList: boolean) => nutritionPlanHtml(plan, week, { ...profile, nutrition: { ...profile.nutrition, shoppingList } }, CREATED);
    expect(withList(true)).toContain('Obst und Gemüse');
    expect(withList(false)).not.toContain('Obst und Gemüse');
  });

  it('enthält in jeder Sprache den ganzen Sicherheitshinweis', () => {
    const { profile, training, week, plan } = setup();
    for (const { code } of LANGS) {
      setLang(code);
      for (const html of [trainingPlanHtml(training), nutritionPlanHtml(plan, week, profile, CREATED), shoppingListHtml(plan, profile, CREATED)]) {
        expect(html).toContain(`<html lang="${code}">`);
        expect(html).toContain(esc(t('Nur für dich erstellt: Für andere Personen passt dieser Plan nicht.')));
        expect(html).toContain(esc(t('Fighter Prep bietet nur Orientierung und ersetzt keine medizinische Beratung. Sprich vor einer Diät oder einem Weightcut mit einer Ärztin, einem Arzt oder einer qualifizierten Ernährungsfachkraft. Brich bei Schwindel, Herzrasen oder anderen Beschwerden sofort ab.')));
        expect(html).not.toMatch(/undefined|\{\d\}|NaN|\[object/);
      }
    }
  });

  it('gibt keine privaten Angaben weiter: Gewicht, Beschwerden, Wünsche', () => {
    const { profile, training, week, plan } = setup();
    const secret = { ...profile, injuries: 'GEHEIM-KNIE', wishes: 'GEHEIM-WUNSCH', currentWeightKg: 77.77, targetWeightKg: 74.44 };
    const all =
      trainingPlanHtml({ ...training, profile: secret, plan: { ...training.plan, injuryNote: 'GEHEIM-NOTIZ', wuensche_umgesetzt: ['GEHEIM-W'] } }) +
      nutritionPlanHtml({ ...plan, wuensche_umgesetzt: ['GEHEIM-W'], wuensche_nicht_umgesetzt: ['GEHEIM-N'] }, week, secret, CREATED);
    expect(all).not.toMatch(/GEHEIM|77[.,]77|74[.,]44/);
  });

  it('macht HTML in Texten von KI und Nutzer unschädlich', () => {
    const { profile, training, week, plan } = setup();
    const evil = '<img src=x onerror=alert(1)>';
    const t1 = structuredClone(training);
    t1.plan.generalTips = [evil];
    t1.plan.phases[0].focus = evil;
    t1.plan.phases[0].sessions[0].note = evil;
    t1.profile.trainingSessions[0].type = evil;
    const p1 = structuredClone(plan);
    p1.tipps = [evil];
    Object.assign(p1.tage[0].mahlzeiten[0], { name: evil, gericht: evil, zeitpunkt: evil, zubereitung: evil });
    for (const html of [trainingPlanHtml(t1), nutritionPlanHtml(p1, week, profile, CREATED)]) {
      expect(html).not.toContain('<img');
      expect(html).toContain('&lt;img');
    }
  });

  it('Einkaufszettel warnt vor Lebensmitteln, die nicht mehr passen', () => {
    const { profile, plan } = setup();
    const vegan = { ...profile, nutrition: { ...profile.nutrition, diet: 'vegan' as const } };
    expect(shoppingListHtml(plan, vegan, CREATED)).toContain('Nicht kaufen');
    expect(shoppingListHtml(plan, profile, CREATED)).not.toContain('Nicht kaufen');
  });

  it('Dateinamen ohne Umlaute und Leerzeichen', () => {
    expect(pdfName('Ernährungsplan')).toBe('Fighter-Prep-Ernaehrungsplan.pdf');
    expect(pdfName('Plan de alimentación')).toBe('Fighter-Prep-Plan-de-alimentacion.pdf');
  });
});
