// NUR AUF DEM SERVER verwenden (wird von src/app/api/nutrition-plan+api.ts importiert).
// Ruft Claude auf, rechnet die Nährwerte nach, gleicht die Mengen an und lässt die KI bei Fehlern einmal nachbessern.

import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

import { foodsForProfile } from '@/data/foods';
import { MAX_ATTEMPTS, MODEL, PlanGenerationError, type ConversationMessage, type SystemBlocks } from '@/lib/training/generate';
import type { DisplayPlan } from '@/lib/training/plan-schema';
import type { WeightProgress } from '@/lib/weight/progress';
import type { FighterProfile, Weekday } from '@/types/profile';

import type { NutritionWeek } from './day-targets';
import type { NutritionFeedback } from './feedback';
import { NutritionPlanSchema, type NutritionPlan } from './plan-schema';
import { buildNutritionSystem, buildNutritionUserPrompt } from './prompt';
import { checkNutritionPlan, microShortfalls, type Totals } from './validate-plan';
import { weekTargets } from './week-targets';
import { msg, type Lang } from '@/i18n';
import { languageBlock } from '@/lib/prompt-language';

export { weekTargets };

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

export async function generateNutritionPlan(
  profile: FighterProfile,
  todayIso: string,
  callModel: CallNutritionModel,
  trainingPlan?: DisplayPlan | null,
  adjust?: { feedback: NutritionFeedback | null; previous: NutritionPlan | null },
  progress?: WeightProgress | null,
  language: Lang = 'de',
): Promise<GeneratedNutrition> {
  if (!profile.nutrition.wanted) throw new PlanGenerationError(msg('Du hast keinen Ernährungsplan gewählt.'), 400);
  const targets = weekTargets(profile, todayIso, trainingPlan, progress);
  if (!targets) {
    throw new PlanGenerationError(msg('Mit deinen Angaben kann die App keinen sicheren Ernährungsplan erstellen. Die Gründe stehen unter „Heute“.'), 422);
  }
  const { week, basis } = targets;
  const weightKg = basis.weight.currentKg;
  const { foods } = foodsForProfile(profile.nutrition);
  const allowed = new Set(foods.map((f) => f.id));

  const notes = week.warnings.length ? [`Hinweise des Codes: ${week.warnings.join(' ')}`] : [];
  const system = buildNutritionSystem(profile, week, foods, weightKg);
  const messages: ConversationMessage[] = [{ role: 'user', content: buildNutritionUserPrompt(profile, notes, adjust) + languageBlock(language) }];
  let lastErrors: string[] = [];

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const reply = await callModel(messages, system);
    if (reply.stopReason === 'refusal') {
      throw new PlanGenerationError(msg('Die KI hat die Anfrage abgelehnt. Bitte prüfe deine Freitext-Angaben.'), 422);
    }
    if (reply.plan) {
      const result = checkNutritionPlan(reply.plan, week, allowed, weightKg);
      // Calcium/Eisen: erst nachbessern lassen; klappt es im letzten Versuch nicht, gilt der Plan trotzdem
      // (die Plan-Seite zeigt dann einen Hinweis). Alle anderen Regeln bleiben hart.
      // In der Kampfwoche nicht: wenige, einfache Tage.
      const micro = week.fightWeek ? [] : microShortfalls(result.plan, profile);
      if (result.errors.length === 0 && (micro.length === 0 || attempt === MAX_ATTEMPTS)) {
        return { plan: result.plan, week, totals: result.totals };
      }
      lastErrors = [...result.errors, ...micro.map((m) => `${m} Mehr calcium- bzw. eisenreiche Lebensmittel aus <lebensmittel> einplanen.`)];
    } else {
      lastErrors = ['Die Antwort war unvollständig oder kein gültiges JSON.'];
    }
    messages.push({ role: 'assistant', content: reply.assistantContent });
    messages.push({
      role: 'user',
      content: `Der Code hat die Nährwerte nachgerechnet. Dein Plan verletzt diese Regeln:\n- ${lastErrors.join('\n- ')}\nBitte liefere den kompletten Plan neu und halte alle Ziele und Grenzen ein.`,
    });
  }

  console.warn('[nutrition-plan] Plan nach Korrektur weiter ungültig:', process.env.NODE_ENV === 'production' ? `${lastErrors.length} Regeln` : lastErrors);
  throw new PlanGenerationError(msg('Die KI hat keinen Ernährungsplan geliefert, der alle Ziele und Regeln einhält. Bitte versuche es noch einmal.'), 502);
}
