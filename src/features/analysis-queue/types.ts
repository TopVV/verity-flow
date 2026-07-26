import type { AnalysisCategory, RiskLevel } from "@/domain/analysis/schema";
import type { ReviewItem, ReviewItemStatus } from "@/domain/review-item/types";

export type QueueSortField = "createdAt" | "confidence" | "status";
export type SortDirection = "asc" | "desc";

export interface QueueQuery {
  search: string;
  status: ReviewItemStatus | "all";
  category: AnalysisCategory | "all";
  risk: RiskLevel | "all";
  sortBy: QueueSortField;
  sortDirection: SortDirection;
  page: number;
  pageSize: number;
}

export interface QueueResult {
  items: ReviewItem[];
  total: number;
  page: number;
  pageSize: number;
}
