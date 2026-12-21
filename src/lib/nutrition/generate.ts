// NUR AUF DEM SERVER verwenden (wird von src/app/api/nutrition-plan+api.ts importiert).
// Ruft Claude auf, rechnet die Nährwerte nach, gleicht die Mengen an und lässt die KI bei Fehlern einmal nachbessern.

import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

import { foodsForProfile } from '@/data/foods';
import { calcPlanBasis, calcPlanBasisNoFight, type PlanBasis } from '@/lib/calc/plan-basis';
import { MAX_ATTEMPTS, MODEL, PlanGenerationError, type ConversationMessage, type SystemBlocks } from '@/lib/training/generate';
import { calcPhases } from '@/lib/training/phases';
import type { DisplayPlan } from '@/lib/training/plan-schema';
import type { FighterProfile, Weekday } from '@/types/profile';

import { extraSessionsOn, nutritionWeek, type NutritionWeek } from './day-targets';
import { NutritionPlanSchema, type NutritionPlan } from './plan-schema';
import { buildNutritionSystem, buildNutritionUserPrompt } from './prompt';
import { checkNutritionPlan, type Totals } from './validate-plan';

export interface NutritionReply {
  plan: NutritionPlan | null;
  assistantContent: Anthropic.Beta.BetaMessageContentParam;
  stopReason: string | null;
}

export type CallNutritionModel = (messages: ConversationMessage[], system: SystemBlocks) => Promise<NutritionReply>;

/** Der echte Aufruf bei Anthropic – gestreamt, weil eine ganze Woche Mahlzeiten eine lange Antwort ist. */
export function createNutritionCaller(client: Anthropic = new Anthropic()): CallNutritionModel {
  return async (messages, system) => {
    const stream = client.beta.messages.stream({
      model: MODEL,
      max_tokens: 32000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium', format: betaZodOutputFormat(NutritionPlanSchema) },
      system,
      messages,
    });
    const response = await stream.finalMessage();
    return {
      plan: response.stop_reason === 'end_turn' ? (response.parsed_output ?? null) : null,
      assistantContent: response.content,
      stopReason: response.stop_reason,
    };
  };
}

export interface GeneratedNutrition {
  plan: NutritionPlan;
  week: NutritionWeek;
  /** Vom Code nachgerechnete Nährwerte je Tag (nach dem Angleichen der Mengen). */
  totals: Partial<Record<Weekday, Totals>>;
}

/** Ziele dieser Woche. Unter 18 immer Gewicht halten („Wachstum hat Vorrang“). null = kein Ernährungsplan möglich. */
export function weekTargets(profile: FighterProfile, todayIso: string, trainingPlan?: DisplayPlan | null): { week: NutritionWeek; basis: PlanBasis } | null {
  const today = new Date(`${todayIso}T12:00:00`);
  let basis = calcPlanBasis(profile, today);
  if (!basis.targets && profile.age < 18) basis = calcPlanBasisNoFight({ ...profile, fightDate: null }, today);
  const extra = trainingPlan ? extraSessionsOn(trainingPlan, calcPhases(profile, todayIso), todayIso) : [];
  const week = nutritionWeek(profile, basis, extra);
  return week ? { week, basis } : null;
}

export async function generateNutritionPlan(
  profile: FighterProfile,
  todayIso: string,
  callModel: CallNutritionModel,
  trainingPlan?: DisplayPlan | null,
): Promise<GeneratedNutrition> {
  if (!profile.nutrition.wanted) throw new PlanGenerationError('Du hast keinen Ernährungsplan gewählt.', 400);
  const targets = weekTargets(profile, todayIso, trainingPlan);
  if (!targets) {
    throw new PlanGenerationError('Mit deinen Angaben kann die App keinen sicheren Ernährungsplan erstellen. Die Gründe stehen in der Übersicht.', 422);
  }
  const { week, basis } = targets;
  const weightKg = basis.weight.currentKg;
  const { foods } = foodsForProfile(profile.nutrition);
  const allowed = new Set(foods.map((f) => f.id));

  const notes = week.warnings.length ? [`Hinweise des Codes: ${week.warnings.join(' ')}`] : [];
  const system = buildNutritionSystem(profile, week, foods, weightKg);
  const messages: ConversationMessage[] = [{ role: 'user', content: buildNutritionUserPrompt(profile, notes) }];
  let lastErrors: string[] = [];

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const reply = await callModel(messages, system);
    if (reply.stopReason === 'refusal') {
      throw new PlanGenerationError('Die KI hat die Anfrage abgelehnt. Bitte prüfe deine Freitext-Angaben.', 422);
    }
    if (reply.plan) {
      const result = checkNutritionPlan(reply.plan, week, allowed, weightKg);
      lastErrors = result.errors;
      if (lastErrors.length === 0) return { plan: result.plan, week, totals: result.totals };
    } else {
      lastErrors = ['Die Antwort war unvollständig oder kein gültiges JSON.'];
    }
    messages.push({ role: 'assistant', content: reply.assistantContent });
    messages.push({
      role: 'user',
      content: `Der Code hat die Nährwerte nachgerechnet. Dein Plan verletzt diese Regeln:\n- ${lastErrors.join('\n- ')}\nBitte liefere den kompletten Plan neu und halte alle Ziele und Grenzen ein.`,
    });
  }

  console.warn('[nutrition-plan] Plan nach Korrektur weiter ungültig:', lastErrors);
  throw new PlanGenerationError('Die KI hat keinen Ernährungsplan geliefert, der alle Ziele und Regeln einhält. Bitte versuche es noch einmal.', 502);
}
