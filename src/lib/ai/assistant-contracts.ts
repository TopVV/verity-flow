import { z } from "zod";

const assistantAnalysisSchema = z.object({
  summary: z.string().min(1).max(2_000),
  category: z.enum(["billing", "product_issue", "account_access", "feature_request", "service_quality", "other"]),
  sentiment: z.enum(["positive", "neutral", "negative"]),
  riskLevel: z.enum(["low", "medium", "high"]),
  detectedIssues: z.array(z.string().min(1).max(500)).max(20),
  signals: z.array(z.object({ text: z.string().min(3).max(240), type: z.enum(["category", "risk", "sentiment"]).optional() })).min(1).max(6),
  suggestedAction: z.string().min(1).max(2_000),
  confidence: z.number().min(0).max(1),
  model: z.string().optional(),
  generatedAt: z.string(),
});

const assistantItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(300),
  content: z.string().min(20).max(12_000),
  source: z.enum(["support_ticket", "customer_feedback", "email"]),
  customerName: z.string().max(200).optional(),
  accountContext: z.object({
    plan: z.string().min(1).max(100),
    customerSince: z.string().min(1).max(40),
    previousContacts: z.number().int().nonnegative(),
    renewalDate: z.string().min(1).max(40),
  }),
  analysis: assistantAnalysisSchema.nullable(),
});

export const assistantRequestSchema = z.object({
  question: z.string().trim().min(3).max(1_000),
  item: assistantItemSchema,
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().min(1).max(2_000),
  })).max(6).default([]),
});

export type AssistantRequest = z.infer<typeof assistantRequestSchema>;
