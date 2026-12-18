// NUR AUF DEM SERVER verwenden (wird von src/app/api/training-plan+api.ts importiert).
// Ruft Claude auf, prüft den Plan und lässt die KI bei Regelverstößen einmal nachbessern.

import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

import type { FighterProfile } from '@/types/profile';

import { calcPhases, type TrainingPhase } from './phases';
import { TrainingPlanSchema, type TrainingPlan } from './plan-schema';
import { TRAINING_SYSTEM_PROMPT, buildTrainingUserPrompt } from './prompt';
import { validatePlan } from './validate-plan';

export const MODEL = 'claude-opus-5-5';
/** 1 Versuch + höchstens 1 Korrektur – sonst wartet der Nutzer zu lange. */
export const MAX_ATTEMPTS = 2;

export type ConversationMessage = Anthropic.Beta.BetaMessageParam;

/** Ergebnis eines KI-Aufrufs – so vereinfacht, dass es sich in Tests leicht nachbauen lässt. */
export interface ModelReply {
  plan: TrainingPlan | null;
  /** Die Antwort so, wie sie für einen Folgeaufruf zurückgegeben werden muss. */
  assistantContent: Anthropic.Beta.BetaMessageContentParam;
  stopReason: string | null;
}

export type CallModel = (messages: ConversationMessage[]) => Promise<ModelReply>;

export class PlanGenerationError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

/** Der echte Aufruf bei Anthropic. */
export function createClaudeCaller(client: Anthropic = new Anthropic()): CallModel {
  return async (messages) => {
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium', format: betaZodOutputFormat(TrainingPlanSchema) },
      system: TRAINING_SYSTEM_PROMPT,
      messages,
    });
    return {
      plan: response.stop_reason === 'end_turn' ? (response.parsed_output ?? null) : null,
      assistantContent: response.content,
      stopReason: response.stop_reason,
    };
  };
}

export interface GeneratedTraining {
  plan: TrainingPlan;
  phases: TrainingPhase[];
}

export async function generateTrainingPlan(
  profile: FighterProfile,
  todayIso: string,
  callModel: CallModel,
): Promise<GeneratedTraining> {
  const phases = calcPhases(profile, todayIso);
  if (phases.length === 0) {
    throw new PlanGenerationError('Der Kampftag liegt nicht in der Zukunft.', 400);
  }

  const messages: ConversationMessage[] = [{ role: 'user', content: buildTrainingUserPrompt(profile, phases, todayIso) }];
  let lastErrors: string[] = [];

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const reply = await callModel(messages);

    if (reply.stopReason === 'refusal') {
      throw new PlanGenerationError('Die KI hat die Anfrage abgelehnt. Bitte prüfe deine Freitext-Angaben.', 422);
    }

    if (reply.plan) {
      lastErrors = validatePlan(reply.plan, phases, profile);
      if (lastErrors.length === 0) return { plan: reply.plan, phases };
    } else {
      lastErrors = ['Die Antwort war unvollständig oder kein gültiges JSON.'];
    }

    // Nachbessern lassen: Antwort unverändert zurückgeben + Liste der Fehler.
    messages.push({ role: 'assistant', content: reply.assistantContent });
    messages.push({
      role: 'user',
      content: `Dein Plan verletzt diese Regeln:\n- ${lastErrors.join('\n- ')}\nBitte liefere den kompletten Plan neu und halte alle Grenzen ein.`,
    });
  }

  console.warn('[training-plan] Plan nach Korrektur weiter ungültig:', lastErrors);
  throw new PlanGenerationError(
    'Die KI hat keinen Plan geliefert, der alle Sicherheitsregeln einhält. Bitte versuche es noch einmal.',
    502,
  );
}
