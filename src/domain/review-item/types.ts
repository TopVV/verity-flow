import type { AnalysisResult } from "@/domain/analysis/schema";

export type ReviewItemStatus =
  | "pending"
  | "processing"
  | "needs_review"
  | "approved"
  | "rejected"
  | "failed";

export type ReviewItemSource = "support_ticket" | "customer_feedback" | "email";

export interface Assignee {
  id: string;
  name: string;
  initials: string;
  color: string;
}

export interface AccountContext {
  plan: string;
  customerSince: string;
  previousContacts: number;
  renewalDate: string;
}

export interface ReviewItem {
  id: string;
  reference: string;
  title: string;
  source: ReviewItemSource;
  content: string;
  customerName?: string;
  accountContext: AccountContext;
  status: ReviewItemStatus;
  assignee: Assignee | null;
  analysis: AnalysisResult | null;
  createdAt: string;
  updatedAt: string;
}
