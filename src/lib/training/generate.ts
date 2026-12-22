// NUR AUF DEM SERVER verwenden (wird von src/app/api/training-plan+api.ts importiert).
// Ruft Claude auf, prüft den Plan und lässt die KI bei Regelverstößen einmal nachbessern.

import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

import type { FighterProfile } from '@/types/profile';

import type { PlanFeedback } from './feedback';
import { calcPhases, noRoomForExtra, type TrainingPhase } from './phases';
import { TrainingPlanSchema, type DisplayPlan, type TrainingPlan } from './plan-schema';
import { buildTrainingSystem, buildTrainingUserPrompt } from './prompt';
import { validatePlan } from './validate-plan';
import { msg, type Lang } from '@/i18n';
import { languageBlock } from '@/lib/prompt-language';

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

export type SystemBlocks = Anthropic.Beta.BetaTextBlockParam[];

/** messages = Gespräch; system = stabiler Teil (mit Cache-Markierung) + Datenblöcke dieser Anfrage. */
export type CallModel = (messages: ConversationMessage[], system: SystemBlocks) => Promise<ModelReply>;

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
  return async (messages, system) => {
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium', format: betaZodOutputFormat(TrainingPlanSchema) },
      system,
      messages,
    });
    return {
      plan: response.stop_reason === 'end_turn' ? (response.parsed_output ?? null) : null,
      assistantContent: response.content,
      stopReason: response.stop_reason,
    };
  };
}

export const NO_ROOM_TEXT =
  msg('Dein reguläres Training ist schon so umfangreich, dass die App kein Zusatztraining empfiehlt. Achte stattdessen auf Schlaf, Ernährung und lockere Regeneration.');

/** Plan ohne Zusatzeinheiten – wird ohne KI erstellt. */
export function noExtraTrainingPlan(phases: TrainingPhase[]): TrainingPlan {
  return {
    phases: phases.map((p) => ({
      phase: p.key,
      focus: msg('Kein Zusatztraining'),
      explanation: NO_ROOM_TEXT,
      sessions: [],
    })),
    injuryNote: '',
    generalTips: [msg('7–9 Stunden Schlaf pro Nacht'), msg('Plane bewusst lockere Tage ein, wenn du dich müde fühlst.')],
    wuensche_umgesetzt: [],
    wuensche_nicht_umgesetzt: [],
  };
}

export interface GeneratedTraining {
  plan: TrainingPlan;
  phases: TrainingPhase[];
}

export interface GenerateOptions {
  /** „Plan anpassen“: Rückmeldung des Kämpfers (Datenblock, lockert nie Grenzen). */
  feedback?: PlanFeedback | null;
  /** Bisheriger Plan als Kurzfassung für die Anpassung. */
  previous?: DisplayPlan | null;
  /** Sprache der Texte im Plan (Standard: Deutsch). */
  language?: Lang;
}

export async function generateTrainingPlan(
  profile: FighterProfile,
  todayIso: string,
  callModel: CallModel,
  options: GenerateOptions = {},
): Promise<GeneratedTraining> {
  const phases = calcPhases(profile, todayIso);
  if (phases.length === 0) {
    throw new PlanGenerationError(msg('Der Kampftag liegt nicht in der Zukunft.'), 400);
  }

  // Kein Platz für Zusatztraining: ohne (bezahlten) KI-Aufruf direkt erklären.
  if (noRoomForExtra(profile)) return { plan: noExtraTrainingPlan(phases), phases };

  const system = buildTrainingSystem(profile, phases);
  const messages: ConversationMessage[] = [{ role: 'user', content: buildTrainingUserPrompt(profile, phases, todayIso, options.feedback, options.previous) + languageBlock(options.language) }];
  let lastErrors: string[] = [];

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const reply = await callModel(messages, system);

    if (reply.stopReason === 'refusal') {
      throw new PlanGenerationError(msg('Die KI hat die Anfrage abgelehnt. Bitte prüfe deine Freitext-Angaben.'), 422);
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

  console.warn('[training-plan] Plan nach Korrektur weiter ungültig:', process.env.NODE_ENV === 'production' ? `${lastErrors.length} Regeln` : lastErrors);
  throw new PlanGenerationError(
    msg('Die KI hat keinen Plan geliefert, der alle Sicherheitsregeln einhält. Bitte versuche es noch einmal.'),
    502,
  );
}
