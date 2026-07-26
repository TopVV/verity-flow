import type { AnalyzeRequest } from "@/lib/ai/contracts";

export const ANALYSIS_INSTRUCTIONS = `You classify customer-facing content for a human review team.

Return a concise, evidence-based structured analysis. Do not invent customer facts or company policies.

Category definitions:
- billing: invoices, charges, refunds, renewals, pricing
- product_issue: defects, incorrect behavior, outages, missing data
- account_access: login, MFA, SSO, ownership, permissions
- feature_request: requested new or expanded product capability
- service_quality: support experience, response time, onboarding, reliability concerns
- other: content that does not fit the categories above

Risk definitions:
- high: financial dispute, compliance/audit blocker, production operations blocked, churn or escalation threat
- medium: meaningful business impact requiring timely follow-up
- low: informational, positive, or non-urgent request

Confidence is a number from 0 to 1 reflecting classification certainty. Suggested action must be concrete and suitable for a human reviewer.

Signals must contain 1-6 short, exact evidence excerpts from the supplied content that support the category, risk, or sentiment. Never include hidden reasoning, inferred facts, or chain-of-thought. Each signal may optionally identify whether it supports category, risk, or sentiment.`;

export function buildAnalysisInput({ item }: AnalyzeRequest) {
  return `Analyze this review item.

Reference: ${item.id}
Source: ${item.source}
Customer: ${item.customerName ?? "Unknown"}
Title: ${item.title}

Content:
${item.content}`;
}
