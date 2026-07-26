"use client";

import { useEffect, useRef, useState } from "react";
import { ActionIcon, Alert, Avatar, Badge, Box, Button, Divider, Drawer, Group, ScrollArea, Stack, Text, Textarea, ThemeIcon, Tooltip } from "@mantine/core";
import { IconArrowUp, IconPlayerStop, IconRefresh, IconSparkles, IconTrash, IconX } from "@tabler/icons-react";
import type { ReviewItem } from "@/domain/review-item/types";
import { useAssistantStream } from "@/features/ai-assistant/hooks/use-assistant-stream";

function getSuggestedPrompts(item: ReviewItem) {
  const risk = item.analysis?.riskLevel ?? "current";
  const category = item.analysis?.category.replaceAll("_", " ") ?? "current";
  return [
    `Why was this classified as ${risk} risk?`,
    `What evidence supports the ${category} category?`,
    "What should I verify before approving?",
    "Draft a concise customer response.",
  ];
}

export function AssistantPanel({ item, open, onClose }: { item: ReviewItem; open: boolean; onClose: () => void }) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);
  const { messages, status, send, stop, retry, clear } = useAssistantStream(item);
  const suggestedPrompts = getSuggestedPrompts(item);
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }, [messages]);
  const submit = () => { const question = input.trim(); if (question) { setInput(""); void send(question); } };

  return (
    <Drawer opened={open} onClose={onClose} position="right" size={440} withCloseButton={false} closeOnEscape={status !== "streaming"} closeOnClickOutside={status !== "streaming"} styles={{ content: { background: "#11151e", borderLeft: "1px solid #292e3c" }, body: { height: "100%", padding: 0 } }}>
      <Stack h="100dvh" gap={0}>
        <Box p="md" style={{ borderBottom: "1px solid #292e3c", background: "#171b25" }}>
          <Group justify="space-between" wrap="nowrap"><Group gap="sm"><ThemeIcon color="violet" variant="light"><IconSparkles size={16} /></ThemeIcon><Box><Text size="sm" fw={650}>Review assistant</Text><Text size="10px" c="dimmed">Grounded in the selected item</Text></Box></Group><Group gap={4}>{messages.length > 0 && <Tooltip label="Clear conversation"><ActionIcon variant="subtle" color="gray" onClick={clear} disabled={status === "streaming"} aria-label="Clear conversation"><IconTrash size={16} /></ActionIcon></Tooltip>}<ActionIcon variant="subtle" color="gray" onClick={onClose} disabled={status === "streaming"} aria-label="Close assistant"><IconX size={18} /></ActionIcon></Group></Group>
          <Badge mt="md" variant="outline" color="gray" size="sm" maw="100%" tt="none">{item.reference} · {item.title}</Badge>
        </Box>
        <ScrollArea style={{ flex: 1 }} p="md">
          {messages.length === 0 ? <Stack gap="lg"><Box p="md" style={{ border: "1px solid #292e3c", borderRadius: 9, background: "#171b25" }}><Text size="xs" fw={650}>Ask about this review</Text><Text size="xs" c="dimmed" mt={6} lh={1.55}>Explain classification signals, isolate the key issue, or suggest the next operational action using only this item’s context.</Text></Box><Stack gap="xs"><Text size="10px" fw={700} c="dimmed" tt="uppercase" style={{ letterSpacing: ".08em" }}>Suggested questions</Text>{suggestedPrompts.map((prompt) => <Button key={prompt} variant="default" justify="flex-start" size="xs" onClick={() => void send(prompt)}>{prompt}</Button>)}</Stack></Stack> : <Stack gap="lg">{messages.map((message) => message.role === "user" ? <Box key={message.id} ml={48} p="sm" style={{ borderRadius: "10px 10px 2px 10px", background: "#5f3dc4" }}><Text size="xs" lh={1.55}>{message.content}</Text></Box> : <Group key={message.id} align="flex-start" wrap="nowrap"><Avatar size={27} color="violet"><IconSparkles size={14} /></Avatar><Text size="xs" lh={1.7} style={{ whiteSpace: "pre-wrap", flex: 1 }}>{message.content}{status === "streaming" && message === messages[messages.length - 1] && <Box component="span" ml={4} style={{ display: "inline-block", width: 5, height: 13, background: "#9775fa", verticalAlign: "text-bottom" }} />}</Text></Group>)}{status === "error" && <Alert color="red" title="Assistant could not respond"><Button size="compact-xs" variant="light" leftSection={<IconRefresh size={13} />} onClick={retry}>Retry</Button></Alert>}<div ref={endRef} /></Stack>}
        </ScrollArea>
        <Box p="md" style={{ borderTop: "1px solid #292e3c", background: "#171b25" }}><Group align="flex-end" wrap="nowrap"><Textarea aria-label="Ask the review assistant" value={input} onChange={(event) => setInput(event.currentTarget.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submit(); } }} disabled={status === "streaming"} placeholder="Ask about this analysis…" autosize minRows={1} maxRows={4} style={{ flex: 1 }} />{status === "streaming" ? <ActionIcon size={36} color="red" variant="light" onClick={stop} aria-label="Stop response"><IconPlayerStop size={17} /></ActionIcon> : <ActionIcon size={36} color="violet" onClick={submit} disabled={!input.trim()} aria-label="Send question"><IconArrowUp size={17} /></ActionIcon>}</Group><Divider my="sm" color="#292e3c" /><Text size="10px" c="gray.5" ta="center">AI suggestions can be inaccurate. Verify against the original content.</Text></Box>
      </Stack>
    </Drawer>
  );
}
