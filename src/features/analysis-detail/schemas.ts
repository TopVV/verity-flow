import { z } from "zod";
import { analysisCategorySchema, riskLevelSchema, sentimentSchema } from "@/domain/analysis/schema";

export const editAnalysisSchema = z.object({
  summary: z.string().trim().min(20, "Summary should be at least 20 characters").max(600),
  category: analysisCategorySchema,
  sentiment: sentimentSchema,
  riskLevel: riskLevelSchema,
  detectedIssuesText: z.string().trim().min(3, "Add at least one detected issue"),
  suggestedAction: z.string().trim().min(15, "Suggested action should be more specific").max(600),
});

export type EditAnalysisInput = z.infer<typeof editAnalysisSchema>;
