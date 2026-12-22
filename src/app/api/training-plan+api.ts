// Server-Funktion: POST /api/training-plan
// Läuft nur auf dem Server. Der API-Schlüssel (ANTHROPIC_API_KEY aus .env) gelangt nie ins Handy oder in den Browser.

import Anthropic from '@anthropic-ai/sdk';

import { LIMIT_REACHED_TEXT } from '@/lib/plan-store';
import { TrainingPlanRequestSchema } from '@/lib/profile-schema';
import { refundGeneration, takeGeneration } from '@/lib/rate-limit';
import { PlanGenerationError, createClaudeCaller, generateTrainingPlan } from '@/lib/training/generate';
import { TrainingPlanSchema } from '@/lib/training/plan-schema';
import { msg } from '@/i18n';

const DAY_MS = 24 * 60 * 60 * 1000;

const fail = (message: string, status: number) => Response.json({ error: message }, { status });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(msg('Ungültige Anfrage.'), 400);
  }

  const parsed = TrainingPlanRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(msg('Deine Daten sind unvollständig. Bitte prüfe sie unter „Meine Daten bearbeiten“.'), 400);
  }
  const { profile, today, deviceId, feedback, language } = parsed.data;
  // Bisheriger Plan (nur für „Plan anpassen“): muss dem Schema entsprechen, sonst wird er ignoriert.
  const previousParsed = parsed.data.previous === undefined ? null : TrainingPlanSchema.safeParse(parsed.data.previous);
  const previous = previousParsed?.success ? previousParsed.data : null;

  // "Heute" kommt vom Handy (lokales Datum) – darf aber nicht weit vom Serverdatum abweichen.
  const diffDays = Math.abs(Date.parse(today) - Date.now()) / DAY_MS;
  if (Number.isNaN(diffDays) || diffDays > 2) {
    return fail(msg('Das Datum deines Geräts scheint falsch eingestellt zu sein.'), 400);
  }

  // Kosten-Schutz: Tageslimit pro Gerät.
  if (!takeGeneration(deviceId, today)) return fail(LIMIT_REACHED_TEXT, 429);

  try {
    const result = await generateTrainingPlan(profile, today, createClaudeCaller(), { feedback, previous, language });
    return Response.json(result);
  } catch (error) {
    refundGeneration(deviceId, today);
    if (error instanceof PlanGenerationError) return fail(error.message, error.status);
    if (error instanceof Anthropic.AuthenticationError) {
      console.error('[training-plan] API-Schlüssel fehlt oder ist ungültig.');
      return fail(msg('Der Server ist noch nicht eingerichtet (API-Schlüssel fehlt oder ist ungültig).'), 500);
    }
    if (error instanceof Anthropic.RateLimitError) {
      return fail(msg('Gerade sind zu viele Anfragen unterwegs. Bitte in einer Minute noch einmal versuchen.'), 429);
    }
    if (error instanceof Anthropic.APIError) {
      console.error('[training-plan] Anthropic-Fehler', error.status, error.message);
      return fail(msg('Die KI ist gerade nicht erreichbar. Bitte später noch einmal versuchen.'), 502);
    }
    // Fehlt der Schlüssel ganz, wirft das SDK schon beim Erstellen einen normalen Fehler.
    console.error('[training-plan] Unerwarteter Fehler', error);
    const text = error instanceof Error && /api.?key|auth/i.test(error.message)
      ? msg('Der Server ist noch nicht eingerichtet (API-Schlüssel fehlt).')
      : msg('Unerwarteter Fehler beim Erstellen des Plans.');
    return fail(text, 500);
  }
}
