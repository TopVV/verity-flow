"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AnalysisResult } from "@/domain/analysis/schema";
import type { ReviewItem } from "@/domain/review-item/types";
import { getReviewItem, updateReviewAnalysis, updateReviewStatus } from "@/data/review-item-repository";
import { analyzeResponseSchema } from "@/lib/ai/contracts";

export function useReviewItem(id: string) {
  return useQuery({ queryKey: ["review-item", id], queryFn: () => getReviewItem(id) });
}

export function useReviewItemActions(id: string) {
  const queryClient = useQueryClient();
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["review-item", id] });
    void queryClient.invalidateQueries({ queryKey: ["review-items"] });
  };

  const statusMutation = useMutation({ mutationFn: (status: "approved" | "rejected") => updateReviewStatus(id, status), onSuccess: refresh });
  const analysisMutation = useMutation({ mutationFn: (analysis: AnalysisResult) => updateReviewAnalysis(id, analysis), onSuccess: refresh });
  const rerunMutation = useMutation({
    mutationFn: async (item: ReviewItem) => {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item: {
            id: item.reference,
            title: item.title,
            content: item.content,
            source: item.source,
            customerName: item.customerName,
          },
        }),
      });
      if (!response.ok) throw new Error("Analysis request failed");
      const result = analyzeResponseSchema.parse(await response.json());
      return updateReviewAnalysis(id, result.analysis);
    },
    onSuccess: refresh,
  });

  return { statusMutation, analysisMutation, rerunMutation };
}
