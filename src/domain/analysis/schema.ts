import { z } from "zod";

export const analysisCategorySchema = z.enum([
  "billing",
  "product_issue",
  "account_access",
  "feature_request",
  "service_quality",
  "other",
]);

export const riskLevelSchema = z.enum(["low", "medium", "high"]);
export const sentimentSchema = z.enum(["positive", "neutral", "negative"]);
export const analysisSignalTypeSchema = z.enum(["category", "risk", "sentiment"]);
export const analysisSignalSchema = z.object({
  text: z.string().trim().min(3).max(240),
  type: analysisSignalTypeSchema.optional(),
});

export const analysisResultSchema = z.object({
  summary: z.string().min(1),
  category: analysisCategorySchema,
  sentiment: sentimentSchema,
  riskLevel: riskLevelSchema,
  detectedIssues: z.array(z.string().min(1)),
  signals: z.array(analysisSignalSchema).min(1).max(6),
  suggestedAction: z.string().min(1),
  confidence: z.number().min(0).max(1),
  model: z.string().optional(),
  generatedAt: z.string().datetime(),
});

export const aiAnalysisOutputSchema = analysisResultSchema.omit({
  generatedAt: true,
  model: true,
});

export type AnalysisCategory = z.infer<typeof analysisCategorySchema>;
export type RiskLevel = z.infer<typeof riskLevelSchema>;
export type Sentiment = z.infer<typeof sentimentSchema>;
export type AnalysisSignal = z.infer<typeof analysisSignalSchema>;
export type AnalysisResult = z.infer<typeof analysisResultSchema>;
export type AiAnalysisOutput = z.infer<typeof aiAnalysisOutputSchema>;
