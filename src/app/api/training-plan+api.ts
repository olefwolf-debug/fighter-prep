// Server-Funktion: POST /api/training-plan
// Läuft nur auf dem Server. Der API-Schlüssel (ANTHROPIC_API_KEY aus .env) gelangt nie ins Handy oder in den Browser.

import Anthropic from '@anthropic-ai/sdk';

import { TrainingPlanRequestSchema } from '@/lib/profile-schema';
import { PlanGenerationError, createClaudeCaller, generateTrainingPlan } from '@/lib/training/generate';

const DAY_MS = 24 * 60 * 60 * 1000;

const fail = (message: string, status: number) => Response.json({ error: message }, { status });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail('Ungültige Anfrage.', 400);
  }

  const parsed = TrainingPlanRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail('Deine Daten sind unvollständig. Bitte prüfe sie unter „Daten bearbeiten“.', 400);
  }
  const { profile, today } = parsed.data;

  // "Heute" kommt vom Handy (lokales Datum) – darf aber nicht weit vom Serverdatum abweichen.
  const diffDays = Math.abs(Date.parse(today) - Date.now()) / DAY_MS;
  if (Number.isNaN(diffDays) || diffDays > 2) {
    return fail('Das Datum deines Geräts scheint falsch eingestellt zu sein.', 400);
  }

  try {
    const result = await generateTrainingPlan(profile, today, createClaudeCaller());
    return Response.json(result);
  } catch (error) {
    if (error instanceof PlanGenerationError) return fail(error.message, error.status);
    if (error instanceof Anthropic.AuthenticationError) {
      console.error('[training-plan] API-Schlüssel fehlt oder ist ungültig.');
      return fail('Der Server ist noch nicht eingerichtet (API-Schlüssel fehlt oder ist ungültig).', 500);
    }
    if (error instanceof Anthropic.RateLimitError) {
      return fail('Gerade sind zu viele Anfragen unterwegs. Bitte in einer Minute noch einmal versuchen.', 429);
    }
    if (error instanceof Anthropic.APIError) {
      console.error('[training-plan] Anthropic-Fehler', error.status, error.message);
      return fail('Die KI ist gerade nicht erreichbar. Bitte später noch einmal versuchen.', 502);
    }
    // Fehlt der Schlüssel ganz, wirft das SDK schon beim Erstellen einen normalen Fehler.
    console.error('[training-plan] Unerwarteter Fehler', error);
    const msg = error instanceof Error && /api.?key|auth/i.test(error.message)
      ? 'Der Server ist noch nicht eingerichtet (API-Schlüssel fehlt).'
      : 'Unerwarteter Fehler beim Erstellen des Plans.';
    return fail(msg, 500);
  }
}
