import "server-only";

import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { aiAnalysisOutputSchema, analysisResultSchema, type AnalysisResult } from "@/domain/analysis/schema";
import { createDemoAnalysis } from "@/lib/ai/demo-analyzer";
import type { AnalyzeRequest, AnalyzeResponse } from "@/lib/ai/contracts";
import { ANALYSIS_INSTRUCTIONS, buildAnalysisInput } from "@/lib/ai/prompts";

const DEFAULT_MODEL = "gpt-5.6-luna";

export async function analyzeReviewItem(request: AnalyzeRequest): Promise<AnalyzeResponse> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    await new Promise((resolve) => setTimeout(resolve, 1_400));
    return {
      mode: "demo",
      analysis: analysisResultSchema.parse({ ...createDemoAnalysis(request), model: "Demo AI", generatedAt: new Date().toISOString() }),
    };
  }

  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL;
  const client = new OpenAI({ apiKey });
  const response = await client.responses.parse({
    model,
    store: false,
    reasoning: { effort: "low" },
    instructions: ANALYSIS_INSTRUCTIONS,
    input: buildAnalysisInput(request),
    text: { format: zodTextFormat(aiAnalysisOutputSchema, "review_analysis") },
  });

  if (!response.output_parsed) throw new Error("The model did not return a structured analysis");

  const analysis: AnalysisResult = analysisResultSchema.parse({
    ...response.output_parsed,
    model,
    generatedAt: new Date().toISOString(),
  });
  return { mode: "live", analysis };
}
