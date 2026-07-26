import "server-only";

import OpenAI from "openai";
import type { AssistantRequest } from "@/lib/ai/assistant-contracts";

const DEFAULT_MODEL = "gpt-5.6-luna";
const encoder = new TextEncoder();

function buildAssistantInstructions(request: AssistantRequest) {
  const analysis = request.item.analysis;
  return `You are a contextual review assistant for a human operations reviewer.
Answer only from the open review item and its current AI analysis. Be direct and concise: usually 2-4 sentences. Explain uncertainty when evidence is limited. Never invent policy, account history, or customer facts.

OPEN ITEM
Reference: ${request.item.id}
Customer: ${request.item.customerName ?? "Unknown"}
Title: ${request.item.title}
Original content: ${request.item.content}

ACCOUNT CONTEXT
Plan: ${request.item.accountContext.plan}
Customer since: ${request.item.accountContext.customerSince}
Previous contacts: ${request.item.accountContext.previousContacts}
Renewal date: ${request.item.accountContext.renewalDate}

CURRENT ANALYSIS
Summary: ${analysis?.summary ?? "Not available"}
Category: ${analysis?.category ?? "Not available"}
Risk: ${analysis?.riskLevel ?? "Not available"}
Sentiment: ${analysis?.sentiment ?? "Not available"}
Confidence: ${analysis ? Math.round(analysis.confidence * 100) + "%" : "Not available"}
Detected issues: ${analysis?.detectedIssues.join(", ") || "None"}
Evidence signals: ${analysis?.signals.map((signal) => `“${signal.text}”`).join(", ") || "None"}
Suggested action: ${analysis?.suggestedAction ?? "Not available"}`;
}

function createDemoAnswer(request: AssistantRequest) {
  const question = request.question.toLowerCase();
  const analysis = request.item.analysis;
  if (question.includes("why") && question.includes("risk")) {
    const riskSignal = analysis?.signals.find((signal) => signal.type === "risk")?.text ?? analysis?.signals[0]?.text;
    return `This was classified as ${analysis?.riskLevel ?? "elevated"} risk because the source says “${riskSignal ?? request.item.title}”, indicating concrete impact or urgency. The classification is based only on the selected review context; verify the account details before taking action.`;
  }
  if (question.includes("evidence") || (question.includes("support") && question.includes("category"))) {
    const category = analysis?.category.replaceAll("_", " ") ?? "the current category";
    const signals = analysis?.signals.filter((signal) => !signal.type || signal.type === "category").slice(0, 2) ?? [];
    const evidence = (signals.length ? signals : analysis?.signals.slice(0, 2) ?? []).map((signal) => `“${signal.text}”`).join(" and ");
    return evidence
      ? `The ${category} category is supported by the source excerpts ${evidence}. These are direct evidence signals from the selected review, not hidden model reasoning.`
      : `The current ${category} classification has no extracted evidence signal. Verify it directly against the original content before approving.`;
  }
  if (question.includes("verify") || question.includes("approv")) {
    return `Before approving, verify the original message against the ${analysis?.category.replaceAll("_", " ") ?? "current"} classification, confirm the stated customer impact, and check that the suggested action does not assume an unverified policy or outcome. Account context shows ${request.item.accountContext.previousContacts} previous contact${request.item.accountContext.previousContacts === 1 ? "" : "s"} on the ${request.item.accountContext.plan} plan.`;
  }
  if (question.includes("summar") || question.includes("key issue")) {
    return analysis?.summary ?? `The customer is contacting the team about: ${request.item.title.toLowerCase()}.`;
  }
  if (question.includes("next") || question.includes("action")) {
    return analysis?.suggestedAction ?? "Assign the item to the relevant owner and provide a clear follow-up within one business day.";
  }
  if (question.includes("customer") && (question.includes("response") || question.includes("draft"))) {
    return `Hi ${request.item.customerName?.split(" ")[0] ?? "there"}, thank you for explaining the issue with ${request.item.title.toLowerCase()}. We’re reviewing the details you shared and will confirm the appropriate next step once they have been verified.`;
  }
  return `The key review signal is “${request.item.title}.” The current analysis classifies it as ${analysis?.category.replaceAll("_", " ") ?? "unclassified"} with ${analysis ? Math.round(analysis.confidence * 100) + "% confidence" : "no confidence score"}. Review the original content before taking action.`;
}

function demoStream(request: AssistantRequest) {
  const answer = createDemoAnswer(request);
  let offset = 0;
  let cancelled = false;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (cancelled) return;
      if (offset >= answer.length) {
        controller.close();
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 45));
      const nextOffset = Math.min(answer.length, offset + 14);
      controller.enqueue(encoder.encode(answer.slice(offset, nextOffset)));
      offset = nextOffset;
    },
    cancel() { cancelled = true; },
  });
}

function liveStream(request: AssistantRequest, signal: AbortSignal) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return demoStream(request);
  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL;
  const client = new OpenAI({ apiKey });

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const input = [
          ...request.history.map((message) => ({ role: message.role, content: message.content } as const)),
          { role: "user" as const, content: request.question },
        ];
        const stream = client.responses.stream({
          model,
          store: false,
          reasoning: { effort: "low" },
          text: { verbosity: "low" },
          instructions: buildAssistantInstructions(request),
          input,
        }, { signal });

        for await (const event of stream) {
          if (event.type === "response.output_text.delta") controller.enqueue(encoder.encode(event.delta));
        }
        controller.close();
      } catch (error) {
        if (signal.aborted) controller.close();
        else controller.error(error);
      }
    },
  });
}

export function streamAssistantResponse(request: AssistantRequest, signal: AbortSignal) {
  return liveStream(request, signal);
}
