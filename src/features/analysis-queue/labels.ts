import type { AnalysisCategory, RiskLevel } from "@/domain/analysis/schema";
import type { ReviewItemSource, ReviewItemStatus } from "@/domain/review-item/types";

export const statusLabels: Record<ReviewItemStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  needs_review: "Needs review",
  approved: "Approved",
  rejected: "Rejected",
  failed: "Failed",
};

export const categoryLabels: Record<AnalysisCategory, string> = {
  billing: "Billing",
  product_issue: "Product issue",
  account_access: "Account access",
  feature_request: "Feature request",
  service_quality: "Service quality",
  other: "Other",
};

export const riskLabels: Record<RiskLevel, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const sourceLabels: Record<ReviewItemSource, string> = {
  support_ticket: "Support ticket",
  customer_feedback: "Customer feedback",
  email: "Email",
};
