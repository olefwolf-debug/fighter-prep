// Server-Funktion: POST /api/nutrition-plan
// Läuft nur auf dem Server. Der API-Schlüssel (ANTHROPIC_API_KEY aus .env) gelangt nie ins Handy oder in den Browser.

import Anthropic from '@anthropic-ai/sdk';

import { LIMIT_REACHED_TEXT } from '@/lib/plan-store';
import { NutritionPlanRequestSchema } from '@/lib/profile-schema';
import { refundGeneration, takeGeneration } from '@/lib/rate-limit';
import { checkAccess, usageKey } from '@/lib/tester-access';
import { createNutritionCaller, generateNutritionPlan } from '@/lib/nutrition/generate';
import { NutritionPlanSchema } from '@/lib/nutrition/plan-schema';
import { PlanGenerationError } from '@/lib/training/generate';
import { TrainingPlanSchema } from '@/lib/training/plan-schema';
import { msg } from '@/i18n';

const DAY_MS = 24 * 60 * 60 * 1000;

const fail = (message: string, status: number) => Response.json({ error: message }, { status });

export async function POST(request: Request) {
  // Zuerst der Einladungscode: Ohne ihn wird nichts gelesen und nichts erstellt.
  const access = checkAccess(request);
  if (!access.ok) return fail(access.message, access.status);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(msg('Ungültige Anfrage.'), 400);
  }

  const parsed = NutritionPlanRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(msg('Deine Daten sind unvollständig. Bitte prüfe sie unter „Meine Daten bearbeiten“.'), 400);
  }
  const { profile, today, deviceId, language } = parsed.data;
  // Aktueller Trainingsplan (optional): für den Verbrauch der Zusatzeinheiten. Ungültig → ignoriert.
  const trainingParsed = parsed.data.trainingPlan === undefined ? null : TrainingPlanSchema.safeParse(parsed.data.trainingPlan);
  const trainingPlan = trainingParsed?.success ? trainingParsed.data : null;
  // „Ernährungsplan anpassen“: bisheriger Plan muss dem Schema entsprechen, sonst wird er ignoriert.
  const previousParsed = parsed.data.previous === undefined ? null : NutritionPlanSchema.safeParse(parsed.data.previous);
  const previous = previousParsed?.success ? previousParsed.data : null;
  const feedback = parsed.data.feedback ?? null;

  // "Heute" kommt vom Handy (lokales Datum) – darf aber nicht weit vom Serverdatum abweichen.
  const diffDays = Math.abs(Date.parse(today) - Date.now()) / DAY_MS;
  if (Number.isNaN(diffDays) || diffDays > 2) {
    return fail(msg('Das Datum deines Geräts scheint falsch eingestellt zu sein.'), 400);
  }

  // Kosten-Schutz: Tageslimit pro Tester (am PC ohne Codes: pro Gerät). Es zählt das Datum des Servers, nicht das vom Handy.
  const key = usageKey(access.tester, deviceId);
  const serverDay = new Date().toISOString().slice(0, 10);
  if (!takeGeneration(key, serverDay)) return fail(LIMIT_REACHED_TEXT, 429);

  try {
    const result = await generateNutritionPlan(profile, today, createNutritionCaller(), trainingPlan, { feedback, previous }, parsed.data.progress, language);
    return Response.json(result);
  } catch (error) {
    refundGeneration(key, serverDay);
    if (error instanceof PlanGenerationError) return fail(error.message, error.status);
    if (error instanceof Anthropic.AuthenticationError) {
      console.error('[nutrition-plan] API-Schlüssel fehlt oder ist ungültig.');
      return fail(msg('Der Server ist noch nicht eingerichtet (API-Schlüssel fehlt oder ist ungültig).'), 500);
    }
    if (error instanceof Anthropic.RateLimitError) {
      return fail(msg('Gerade sind zu viele Anfragen unterwegs. Bitte in einer Minute noch einmal versuchen.'), 429);
    }
    if (error instanceof Anthropic.APIError) {
      console.error('[nutrition-plan] Anthropic-Fehler', error.status, error.message);
      return fail(msg('Die KI ist gerade nicht erreichbar. Bitte später noch einmal versuchen.'), 502);
    }
    // Fehlt der Schlüssel ganz, wirft das SDK schon beim Erstellen einen normalen Fehler.
    console.error('[nutrition-plan] Unerwarteter Fehler', error);
    const text = error instanceof Error && /api.?key|auth/i.test(error.message)
      ? msg('Der Server ist noch nicht eingerichtet (API-Schlüssel fehlt).')
      : msg('Unerwarteter Fehler beim Erstellen des Ernährungsplans.');
    return fail(text, 500);
  }
}
