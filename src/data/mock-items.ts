import type { AnalysisCategory, RiskLevel, Sentiment } from "@/domain/analysis/schema";
import type { AccountContext, Assignee, ReviewItem, ReviewItemStatus, ReviewItemSource } from "@/domain/review-item/types";

export const assignees = {
  maya: { id: "usr_maya", name: "Maya Chen", initials: "MC", color: "#7c3aed" },
  leo: { id: "usr_leo", name: "Leo Martins", initials: "LM", color: "#0284c7" },
  nina: { id: "usr_nina", name: "Nina Patel", initials: "NP", color: "#db2777" },
} satisfies Record<string, Assignee>;

const accountContexts: Record<string, AccountContext> = {
  rev_001: { plan: "Annual Pro", customerSince: "2024-03-01", previousContacts: 3, renewalDate: "2026-07-25" },
  rev_002: { plan: "Enterprise Compliance", customerSince: "2023-09-01", previousContacts: 5, renewalDate: "2026-10-01" },
  rev_003: { plan: "Team", customerSince: "2025-01-01", previousContacts: 1, renewalDate: "2027-01-14" },
  rev_004: { plan: "Business", customerSince: "2024-06-01", previousContacts: 2, renewalDate: "2026-08-18" },
  rev_005: { plan: "Enterprise", customerSince: "2022-11-01", previousContacts: 7, renewalDate: "2026-11-03" },
  rev_006: { plan: "Annual Pro", customerSince: "2026-02-01", previousContacts: 2, renewalDate: "2027-02-12" },
  rev_007: { plan: "Enterprise", customerSince: "2023-04-01", previousContacts: 4, renewalDate: "2026-08-02" },
  rev_008: { plan: "Business", customerSince: "2025-05-01", previousContacts: 1, renewalDate: "2027-05-20" },
  rev_009: { plan: "Annual Pro", customerSince: "2024-10-01", previousContacts: 6, renewalDate: "2026-10-09" },
  rev_010: { plan: "Team", customerSince: "2025-08-01", previousContacts: 2, renewalDate: "2026-08-21" },
  rev_011: { plan: "Business", customerSince: "2023-12-01", previousContacts: 4, renewalDate: "2026-12-05" },
  rev_012: { plan: "Enterprise", customerSince: "2022-07-01", previousContacts: 2, renewalDate: "2026-09-15" },
  rev_013: { plan: "Annual Pro", customerSince: "2024-02-01", previousContacts: 3, renewalDate: "2027-02-08" },
  rev_014: { plan: "Team", customerSince: "2025-04-01", previousContacts: 1, renewalDate: "2027-04-11" },
};

interface ItemInput {
  id: string;
  reference: string;
  title: string;
  customer: string;
  content: string;
  source: ReviewItemSource;
  status: ReviewItemStatus;
  category?: AnalysisCategory;
  risk?: RiskLevel;
  sentiment?: Sentiment;
  confidence?: number;
  signals?: string[];
  assignee?: Assignee | null;
  createdAt: string;
}

function createItem(input: ItemInput): ReviewItem {
  const fallbackSignals = input.content.split(/[.!?]/).map((part) => part.trim()).filter((part) => part.length >= 12).slice(0, 3);
  const analysis = input.category && input.risk && input.sentiment && input.confidence !== undefined
    ? {
        summary: input.content.slice(0, 150),
        category: input.category,
        sentiment: input.sentiment,
        riskLevel: input.risk,
        detectedIssues: [input.title],
        signals: (input.signals ?? fallbackSignals).map((text) => ({ text })),
        suggestedAction: "Review the customer context and follow up within one business day.",
        confidence: input.confidence,
        model: "Demo classifier",
        generatedAt: input.createdAt,
      }
    : null;

  return {
    id: input.id,
    reference: input.reference,
    title: input.title,
    source: input.source,
    content: input.content,
    customerName: input.customer,
    accountContext: accountContexts[input.id],
    status: input.status,
    assignee: input.assignee ?? null,
    analysis,
    createdAt: input.createdAt,
    updatedAt: input.createdAt,
  };
}

export const mockReviewItems: ReviewItem[] = [
  createItem({ id: "rev_001", reference: "CS-2841", title: "Unexpected renewal charge after cancellation", customer: "Northstar Labs", content: "We cancelled our annual plan two weeks before renewal, but the card was charged this morning. Our finance team needs this reversed today. If this is not resolved quickly, we will dispute the charge and reconsider the account.", source: "support_ticket", status: "needs_review", category: "billing", risk: "high", sentiment: "negative", confidence: 0.96, signals: ["cancelled our annual plan two weeks before renewal", "the card was charged this morning", "we will dispute the charge and reconsider the account"], assignee: assignees.maya, createdAt: "2026-07-25T08:42:00.000Z" }),
  createItem({ id: "rev_002", reference: "CS-2839", title: "Exported report contains incomplete records", customer: "Canopy Health", content: "The July compliance export is missing approximately 120 records. The dashboard shows them correctly, but they are absent from the CSV. This blocks our monthly audit submission.", source: "support_ticket", status: "needs_review", category: "product_issue", risk: "high", sentiment: "negative", confidence: 0.91, assignee: assignees.leo, createdAt: "2026-07-25T07:18:00.000Z" }),
  createItem({ id: "rev_003", reference: "FB-1932", title: "More granular project permissions", customer: "LatticeWorks", content: "We would love the ability to limit contractors to individual projects instead of the whole workspace. The current roles are too broad for our external collaborators.", source: "customer_feedback", status: "approved", category: "feature_request", risk: "low", sentiment: "positive", confidence: 0.94, assignee: assignees.nina, createdAt: "2026-07-24T16:05:00.000Z" }),
  createItem({ id: "rev_004", reference: "EM-1077", title: "Unable to access admin workspace", customer: "Meridian & Co.", content: "Our primary administrator left the company and the recovery email is no longer accessible. We need ownership transferred to a current employee before Monday.", source: "email", status: "needs_review", category: "account_access", risk: "medium", sentiment: "neutral", confidence: 0.78, createdAt: "2026-07-24T14:33:00.000Z" }),
  createItem({ id: "rev_005", reference: "CS-2827", title: "Repeated API timeouts in production", customer: "Pioneer Freight", content: "API requests have timed out intermittently for three days. This is affecting dispatch operations across two regions and our team has not received a useful incident update.", source: "support_ticket", status: "processing", category: "service_quality", risk: "high", sentiment: "negative", confidence: 0.88, assignee: assignees.leo, createdAt: "2026-07-24T11:50:00.000Z" }),
  createItem({ id: "rev_006", reference: "FB-1924", title: "Excellent onboarding support", customer: "Brightwave", content: "Your onboarding team made our migration incredibly smooth. The clear milestones and fast answers helped us launch a week ahead of schedule.", source: "customer_feedback", status: "approved", category: "service_quality", risk: "low", sentiment: "positive", confidence: 0.98, assignee: assignees.nina, createdAt: "2026-07-23T15:22:00.000Z" }),
  createItem({ id: "rev_007", reference: "CS-2819", title: "Invoice does not match contracted rate", customer: "Fieldstone Group", content: "The latest invoice uses the standard per-seat rate rather than the negotiated enterprise rate in our renewal agreement. Please provide a corrected invoice.", source: "support_ticket", status: "rejected", category: "billing", risk: "medium", sentiment: "negative", confidence: 0.72, assignee: assignees.maya, createdAt: "2026-07-23T10:14:00.000Z" }),
  createItem({ id: "rev_008", reference: "EM-1062", title: "Request for SSO setup guidance", customer: "Arcstone Energy", content: "Our IT team is ready to configure SAML SSO. Could you share the metadata requirements and confirm whether a test environment is available?", source: "email", status: "approved", category: "account_access", risk: "low", sentiment: "neutral", confidence: 0.89, assignee: assignees.maya, createdAt: "2026-07-22T17:45:00.000Z" }),
  createItem({ id: "rev_009", reference: "CS-2806", title: "Duplicate notifications overwhelm the team", customer: "Kite & Harbor", content: "Every assignment triggers three identical emails for multiple users. We have disabled notifications temporarily, but now the team is missing important updates.", source: "support_ticket", status: "needs_review", category: "product_issue", risk: "medium", sentiment: "negative", confidence: 0.84, assignee: assignees.nina, createdAt: "2026-07-22T09:12:00.000Z" }),
  createItem({ id: "rev_010", reference: "FB-1908", title: "Saved dashboard views for weekly reviews", customer: "Morrow Studio", content: "Could users save a filtered dashboard view and share it with their team? We recreate the same configuration before every weekly review.", source: "customer_feedback", status: "pending", assignee: assignees.leo, createdAt: "2026-07-21T13:28:00.000Z" }),
  createItem({ id: "rev_011", reference: "CS-2794", title: "Workspace data appears out of date", customer: "Aster Financial", content: "Changes made yesterday are not visible to several team members. Refreshing and signing in again did not resolve it. Please advise whether there is an active incident.", source: "support_ticket", status: "failed", category: "product_issue", risk: "medium", sentiment: "negative", confidence: 0.64, createdAt: "2026-07-20T18:02:00.000Z" }),
  createItem({ id: "rev_012", reference: "EM-1041", title: "Question about data retention controls", customer: "Cedar Legal", content: "We are reviewing our information governance policy and need to understand available data retention periods and deletion controls for enterprise accounts.", source: "email", status: "approved", category: "other", risk: "low", sentiment: "neutral", confidence: 0.69, assignee: assignees.maya, createdAt: "2026-07-19T12:40:00.000Z" }),
  createItem({ id: "rev_013", reference: "CS-2779", title: "Account locked after MFA device change", customer: "Juniper Systems", content: "Our operations lead replaced their phone and can no longer complete MFA. Backup codes are unavailable and several approvals are waiting.", source: "support_ticket", status: "needs_review", category: "account_access", risk: "medium", sentiment: "negative", confidence: 0.86, assignee: assignees.leo, createdAt: "2026-07-18T08:54:00.000Z" }),
  createItem({ id: "rev_014", reference: "FB-1883", title: "Bulk archive completed projects", customer: "Signal House", content: "A bulk archive action would make quarterly workspace cleanup much faster. Right now each completed project must be archived individually.", source: "customer_feedback", status: "approved", category: "feature_request", risk: "low", sentiment: "neutral", confidence: 0.92, assignee: assignees.nina, createdAt: "2026-07-17T15:16:00.000Z" }),
];
