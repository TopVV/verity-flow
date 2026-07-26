import type { AnalysisCategory, RiskLevel } from "@/domain/analysis/schema";
import type { ReviewItem, ReviewItemStatus } from "@/domain/review-item/types";

export interface AnalyticsSnapshot {
  totalItems: number;
  analyzedItems: number;
  completedDecisions: number;
  approvedItems: number;
  approvalRate: number;
  flaggedItems: number;
  averageConfidence: number;
  categories: Array<{ category: AnalysisCategory; count: number; percentage: number }>;
  risks: Array<{ risk: RiskLevel; count: number; percentage: number }>;
  statuses: Array<{ status: ReviewItemStatus; count: number; percentage: number }>;
  recentDecisions: ReviewItem[];
}

const categoryOrder: AnalysisCategory[] = ["product_issue", "billing", "account_access", "service_quality", "feature_request", "other"];
const riskOrder: RiskLevel[] = ["high", "medium", "low"];
const statusOrder: ReviewItemStatus[] = ["needs_review", "processing", "pending", "approved", "rejected", "failed"];

function toDistribution<T extends string>(values: T[], order: T[]) {
  const total = values.length;
  return order.map((value) => {
    const count = values.filter((candidate) => candidate === value).length;
    return { count, percentage: total === 0 ? 0 : (count / total) * 100 };
  });
}

export function buildAnalyticsSnapshot(items: ReviewItem[]): AnalyticsSnapshot {
  const analyzed = items.filter((item) => item.analysis);
  const completed = items.filter((item) => item.status === "approved" || item.status === "rejected");
  const approvedItems = completed.filter((item) => item.status === "approved").length;
  const confidenceTotal = analyzed.reduce((sum, item) => sum + (item.analysis?.confidence ?? 0), 0);

  return {
    totalItems: items.length,
    analyzedItems: analyzed.length,
    completedDecisions: completed.length,
    approvedItems,
    approvalRate: completed.length === 0 ? 0 : approvedItems / completed.length,
    flaggedItems: analyzed.filter((item) => item.analysis?.riskLevel === "high").length,
    averageConfidence: analyzed.length === 0 ? 0 : confidenceTotal / analyzed.length,
    categories: toDistribution(analyzed.map((item) => item.analysis!.category), categoryOrder).map((value, index) => ({ category: categoryOrder[index], ...value })),
    risks: toDistribution(analyzed.map((item) => item.analysis!.riskLevel), riskOrder).map((value, index) => ({ risk: riskOrder[index], ...value })),
    statuses: toDistribution(items.map((item) => item.status), statusOrder).map((value, index) => ({ status: statusOrder[index], ...value })),
    recentDecisions: completed.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5),
  };
}
