import { mockReviewItems } from "@/data/mock-items";
import type { AnalysisResult } from "@/domain/analysis/schema";
import type { ReviewItem } from "@/domain/review-item/types";
import type { ReviewItemStatus } from "@/domain/review-item/types";
import type { QueueQuery, QueueResult } from "@/features/analysis-queue/types";

const statusOrder: Record<ReviewItemStatus, number> = {
  failed: 0,
  needs_review: 1,
  processing: 2,
  pending: 3,
  rejected: 4,
  approved: 5,
};

export async function getReviewItems(query: QueueQuery): Promise<QueueResult> {
  await new Promise((resolve) => setTimeout(resolve, 650));

  const normalizedSearch = query.search.trim().toLowerCase();
  const filtered = mockReviewItems.filter((item) => {
    const matchesSearch = !normalizedSearch || [item.title, item.reference, item.customerName, item.content]
      .some((value) => value?.toLowerCase().includes(normalizedSearch));
    const matchesStatus = query.status === "all" || item.status === query.status;
    const matchesCategory = query.category === "all" || item.analysis?.category === query.category;
    const matchesRisk = query.risk === "all" || item.analysis?.riskLevel === query.risk;
    return matchesSearch && matchesStatus && matchesCategory && matchesRisk;
  });

  const sorted = [...filtered].sort((a, b) => {
    let comparison = 0;
    if (query.sortBy === "createdAt") comparison = a.createdAt.localeCompare(b.createdAt);
    if (query.sortBy === "confidence") comparison = (a.analysis?.confidence ?? -1) - (b.analysis?.confidence ?? -1);
    if (query.sortBy === "status") comparison = statusOrder[a.status] - statusOrder[b.status];
    return query.sortDirection === "asc" ? comparison : -comparison;
  });

  const start = query.page * query.pageSize;
  return {
    items: sorted.slice(start, start + query.pageSize),
    total: sorted.length,
    page: query.page,
    pageSize: query.pageSize,
  };
}

export async function getReviewItem(id: string): Promise<ReviewItem | null> {
  await new Promise((resolve) => setTimeout(resolve, 420));
  return mockReviewItems.find((item) => item.id === id) ?? null;
}

export async function updateReviewAnalysis(id: string, analysis: AnalysisResult): Promise<ReviewItem> {
  await new Promise((resolve) => setTimeout(resolve, 450));
  const index = mockReviewItems.findIndex((candidate) => candidate.id === id);
  if (index === -1) throw new Error("Review item not found");
  const updated = { ...mockReviewItems[index], analysis, status: "needs_review" as const, updatedAt: new Date().toISOString() };
  mockReviewItems[index] = updated;
  return updated;
}

export async function updateReviewStatus(id: string, status: ReviewItem["status"]): Promise<ReviewItem> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  const index = mockReviewItems.findIndex((candidate) => candidate.id === id);
  if (index === -1) throw new Error("Review item not found");
  const updated = { ...mockReviewItems[index], status, updatedAt: new Date().toISOString() };
  mockReviewItems[index] = updated;
  return updated;
}

export async function rerunReviewAnalysis(id: string): Promise<ReviewItem> {
  const index = mockReviewItems.findIndex((candidate) => candidate.id === id);
  if (index === -1) throw new Error("Review item not found");
  const item = mockReviewItems[index];
  mockReviewItems[index] = { ...item, status: "processing" };
  await new Promise((resolve) => setTimeout(resolve, 1_800));
  const updated = {
    ...item,
    status: "needs_review" as const,
    analysis: item.analysis ? { ...item.analysis, confidence: Math.min(0.99, item.analysis.confidence + 0.03), generatedAt: new Date().toISOString() } : null,
    updatedAt: new Date().toISOString(),
  };
  mockReviewItems[index] = updated;
  return updated;
}
