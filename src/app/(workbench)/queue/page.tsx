import type { Metadata } from "next";
import { Suspense } from "react";
import { QueuePage } from "@/features/analysis-queue/components/queue-page";

export const metadata: Metadata = { title: "Analysis queue" };

export default function AnalysisQueuePage() {
  return (
    <Suspense fallback={null}>
      <QueuePage />
    </Suspense>
  );
}
