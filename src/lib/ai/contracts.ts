import { z } from "zod";
import { analysisResultSchema } from "@/domain/analysis/schema";

export const analyzeRequestSchema = z.object({
  item: z.object({
    id: z.string().min(1),
    title: z.string().min(1).max(300),
    content: z.string().min(20).max(12_000),
    source: z.enum(["support_ticket", "customer_feedback", "email"]),
    customerName: z.string().max(200).optional(),
  }),
});

export const analyzeResponseSchema = z.object({
  analysis: analysisResultSchema,
  mode: z.enum(["live", "demo"]),
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
export type AnalyzeResponse = z.infer<typeof analyzeResponseSchema>;
