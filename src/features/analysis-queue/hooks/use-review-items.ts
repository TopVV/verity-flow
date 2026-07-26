"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getReviewItems } from "@/data/review-item-repository";
import type { QueueQuery } from "@/features/analysis-queue/types";

export function useReviewItems(query: QueueQuery) {
  return useQuery({
    queryKey: ["review-items", query],
    queryFn: () => getReviewItems(query),
    placeholderData: keepPreviousData,
  });
}
