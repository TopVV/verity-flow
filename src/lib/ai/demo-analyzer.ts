import type { AiAnalysisOutput, AnalysisCategory, RiskLevel, Sentiment } from "@/domain/analysis/schema";
import type { AnalyzeRequest } from "@/lib/ai/contracts";

const categorySignals: Array<[AnalysisCategory, string[]]> = [
  ["billing", ["invoice", "charge", "charged", "billing", "refund", "renewal", "rate"]],
  ["account_access", ["login", "locked", "access", "mfa", "sso", "password", "ownership"]],
  ["feature_request", ["could", "would love", "feature", "ability", "request"]],
  ["product_issue", ["missing", "error", "incorrect", "timeout", "duplicate", "not visible", "not working"]],
  ["service_quality", ["support", "onboarding", "response", "incident", "migration"]],
];

export function createDemoAnalysis({ item }: AnalyzeRequest): AiAnalysisOutput {
  const text = `${item.title} ${item.content}`.toLowerCase();
  const category = categorySignals.find(([, signals]) => signals.some((signal) => text.includes(signal)))?.[0] ?? "other";
  const highRiskSignals = ["dispute", "audit", "production", "blocked", "reconsider", "urgent", "finance team"];
  const mediumRiskSignals = ["affecting", "unable", "missing", "incorrect", "not received", "locked"];
  const riskLevel: RiskLevel = highRiskSignals.some((signal) => text.includes(signal)) ? "high" : mediumRiskSignals.some((signal) => text.includes(signal)) ? "medium" : "low";
  const positiveSignals = ["excellent", "smooth", "love", "ahead of schedule", "thank"];
  const negativeSignals = ["missing", "charged", "unable", "timeout", "incorrect", "dispute", "blocks", "locked"];
  const sentiment: Sentiment = positiveSignals.some((signal) => text.includes(signal)) ? "positive" : negativeSignals.some((signal) => text.includes(signal)) ? "negative" : "neutral";
  const summary = item.content.length > 190 ? `${item.content.slice(0, 187).trimEnd()}…` : item.content;
  const evidenceTerms = [...highRiskSignals, ...mediumRiskSignals, ...categorySignals.flatMap(([, signals]) => signals)];
  const fragments = item.content.split(/[.!?;,]/).map((part) => part.trim()).filter((part) => part.length >= 10);
  const matchedSignals = fragments.filter((fragment) => evidenceTerms.some((term) => fragment.toLowerCase().includes(term))).slice(0, 3);
  const signals = (matchedSignals.length ? matchedSignals : fragments.slice(0, 2)).map((signal) => ({ text: signal }));

  return {
    summary,
    category,
    sentiment,
    riskLevel,
    detectedIssues: [item.title],
    signals,
    suggestedAction: riskLevel === "high" ? "Escalate to the responsible operations owner and provide the customer with a same-day response." : "Assign the item to the relevant team and provide a clear follow-up within one business day.",
    confidence: category === "other" ? 0.68 : riskLevel === "high" ? 0.94 : 0.87,
  };
}
