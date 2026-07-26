"use client";

import { useRef, useState } from "react";
import type { ReviewItem } from "@/domain/review-item/types";

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export function useAssistantStream(item: ReviewItem) {
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [status, setStatus] = useState<"idle" | "streaming" | "error">("idle");
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const send = async (question: string) => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || status === "streaming") return;
    const userMessage: AssistantMessage = { id: crypto.randomUUID(), role: "user", content: trimmedQuestion };
    const assistantId = crypto.randomUUID();
    const history = messages.slice(-6).map(({ role, content }) => ({ role, content }));
    setMessages((current) => [...current, userMessage, { id: assistantId, role: "assistant", content: "" }]);
    setLastQuestion(trimmedQuestion);
    setStatus("streaming");
    const abortController = new AbortController();
    abortRef.current = abortController;
    const markRequestFailed = () => {
      setMessages((current) => current.filter((message) => message.id !== assistantId));
      setStatus("error");
    };

    try {
      const response = await fetch("/api/ai/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abortController.signal,
        body: JSON.stringify({
          question: trimmedQuestion,
          history,
          item: {
            id: item.reference,
            title: item.title,
            content: item.content,
            source: item.source,
            customerName: item.customerName,
            accountContext: item.accountContext,
            analysis: item.analysis,
          },
        }),
      });
      if (!response.ok || !response.body) {
        markRequestFailed();
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let receivedContent = false;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        if (!chunk) continue;
        receivedContent = true;
        setMessages((current) => current.map((message) => message.id === assistantId ? { ...message, content: message.content + chunk } : message));
      }
      if (!receivedContent && !abortController.signal.aborted) {
        markRequestFailed();
        return;
      }
      setStatus("idle");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") setStatus("idle");
      else {
        markRequestFailed();
      }
    } finally {
      abortRef.current = null;
    }
  };

  const stop = () => abortRef.current?.abort();
  const retry = () => { if (lastQuestion) void send(lastQuestion); };
  const clear = () => { abortRef.current?.abort(); setMessages([]); setStatus("idle"); setLastQuestion(null); };

  return { messages, status, send, stop, retry, clear };
}
