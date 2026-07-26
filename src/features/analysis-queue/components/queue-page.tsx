"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ActionIcon,
  Accordion,
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Group,
  Kbd,
  Loader,
  Menu,
  Progress,
  ScrollArea,
  SegmentedControl,
  Skeleton,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Title,
  Tooltip,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { useHotkeys, useMediaQuery } from "@mantine/hooks";
import {
  IconAlertTriangle,
  IconArrowRight,
  IconArrowLeft,
  IconCheck,
  IconCircleCheck,
  IconDots,
  IconEdit,
  IconFilter,
  IconInbox,
  IconMessageCircle,
  IconQuote,
  IconRefresh,
  IconSearch,
  IconSparkles,
  IconX,
} from "@tabler/icons-react";
import type { ReviewItem, ReviewItemStatus } from "@/domain/review-item/types";
import { useReviewItems } from "@/features/analysis-queue/hooks/use-review-items";
import { categoryLabels, riskLabels, sourceLabels, statusLabels } from "@/features/analysis-queue/labels";
import { useReviewItemActions } from "@/features/analysis-detail/hooks/use-review-item";
import type { EditAnalysisInput } from "@/features/analysis-detail/schemas";
import { EditAnalysisDialog } from "@/features/analysis-detail/components/edit-analysis-dialog";
import { AssistantPanel } from "@/features/ai-assistant/components/assistant-panel";
import classes from "./queue-page.module.css";

type QueueView = "active" | "flagged" | "completed";
type MobilePane = "queue" | "content" | "analysis";

const statusColors: Record<ReviewItemStatus, string> = {
  pending: "gray",
  processing: "violet",
  needs_review: "yellow",
  approved: "teal",
  rejected: "red",
  failed: "red",
};

const allItemsQuery = {
  search: "",
  status: "all" as const,
  category: "all" as const,
  risk: "all" as const,
  sortBy: "createdAt" as const,
  sortDirection: "desc" as const,
  page: 0,
  pageSize: 100,
};

function matchesView(item: ReviewItem, view: QueueView) {
  if (view === "flagged") return item.analysis?.riskLevel === "high" && !["approved", "rejected"].includes(item.status);
  if (view === "completed") return item.status === "approved" || item.status === "rejected";
  return !["approved", "rejected"].includes(item.status);
}

function ReviewRow({ item, selected, onSelect }: { item: ReviewItem; selected: boolean; onSelect: () => void }) {
  const confidence = item.analysis ? Math.round(item.analysis.confidence * 100) : null;
  return (
    <button type="button" className={`${classes.reviewRow} ${selected ? classes.reviewRowSelected : ""}`} onClick={onSelect}>
      <Group justify="space-between" align="flex-start" gap="xs" wrap="nowrap">
        <Box style={{ minWidth: 0 }}>
          <Text size="xs" fw={650} lineClamp={2} c={selected ? "gray.0" : "gray.2"}>{item.title}</Text>
          <Text size="10px" c="gray.6" mt={5}>{item.reference} · {sourceLabels[item.source]}</Text>
        </Box>
        {item.analysis?.riskLevel === "high" && <Box className={classes.riskDot} title="High risk" />}
      </Group>
      <Group justify="space-between" mt="sm" gap="xs" wrap="nowrap">
        <Badge size="xs" variant="light" color={statusColors[item.status]}>{statusLabels[item.status]}</Badge>
        <Group gap={6} wrap="nowrap">
          {confidence !== null && <Text size="10px" c={confidence < 75 ? "yellow.5" : "gray.5"} ff="monospace">{confidence}%</Text>}
          <Text size="10px" c="gray.6">{new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(item.createdAt))}</Text>
        </Group>
      </Group>
    </button>
  );
}

function PanelHeader({ eyebrow, title, action }: { eyebrow: string; title: string; action?: React.ReactNode }) {
  return (
    <Group justify="space-between" wrap="nowrap" className={classes.panelHeader}>
      <Box style={{ minWidth: 0 }}>
        <Text size="10px" fw={700} c="gray.6" tt="uppercase" style={{ letterSpacing: ".09em" }}>{eyebrow}</Text>
        <Text size="sm" fw={650} c="gray.1" truncate>{title}</Text>
      </Box>
      {action}
    </Group>
  );
}

function AccountContextBlock({ item }: { item: ReviewItem }) {
  const values = [
    { label: "Plan", value: item.accountContext.plan },
    { label: "Customer since", value: new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(item.accountContext.customerSince)) },
    { label: "Previous contacts", value: String(item.accountContext.previousContacts) },
    { label: "Renewal date", value: new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(item.accountContext.renewalDate)) },
  ];

  return <Box component="section" className={classes.accountContext} aria-labelledby={`account-context-${item.id}`}>
    <Text component="h3" id={`account-context-${item.id}`} className={classes.fieldLabel}>Account context</Text>
    <Box component="dl" className={classes.contextGrid}>{values.map((entry) => <Box component="div" key={entry.label} className={classes.contextEntry}><Text component="dt" size="10px" c="gray.5">{entry.label}</Text><Text component="dd" size="xs" fw={600} c="gray.2" mt={4}>{entry.value}</Text></Box>)}</Box>
  </Box>;
}

function EmptySelection() {
  return <Stack align="center" justify="center" h="100%" px="xl"><ThemeIcon size={44} radius="xl" variant="light" color="gray"><IconInbox size={20} /></ThemeIcon><Text size="sm" fw={600}>Select a review item</Text><Text size="xs" c="gray.6" ta="center">Choose an item from the queue to inspect its source and AI analysis.</Text></Stack>;
}

function ShortcutKey({ children }: { children: string }) {
  return <Kbd aria-hidden size="xs" className={classes.shortcutKey}>{children}</Kbd>;
}

function shortcutIsBlocked(event: KeyboardEvent) {
  if (event.metaKey || event.ctrlKey || event.altKey) return true;
  const target = event.target;
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable || target.closest("input, textarea, select, [contenteditable='true']")) return true;
  if (target.closest("button, a, [role='button'], [role='textbox'], [role='combobox'], [role='listbox']")) return true;
  return Boolean(document.querySelector("[role='dialog']"));
}

export function QueuePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [mobilePane, setMobilePane] = useState<MobilePane>("queue");
  const isMobile = useMediaQuery("(max-width: 700px)");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const { data, isLoading, isError, refetch } = useReviewItems(allItemsQuery);
  const items = useMemo(() => data?.items ?? [], [data?.items]);
  const requestedView = searchParams.get("view");
  const view: QueueView = requestedView === "flagged" || requestedView === "completed" ? requestedView : "active";
  const visibleItems = useMemo(() => items.filter((item) => matchesView(item, view) && [item.title, item.reference, item.customerName, item.content].some((value) => value?.toLowerCase().includes(deferredSearch.toLowerCase()))), [items, view, deferredSearch]);
  const requestedId = searchParams.get("item");
  const selectedItem = items.find((item) => item.id === requestedId) ?? visibleItems[0] ?? null;
  const actions = useReviewItemActions(selectedItem?.id ?? "none");

  useEffect(() => {
    if (!requestedId && selectedItem) {
      const viewParam = requestedView ? `&view=${view}` : "";
      router.replace(`/queue?item=${selectedItem.id}${viewParam}`, { scroll: false });
    }
  }, [requestedId, requestedView, router, selectedItem, view]);

  const selectItem = (item: ReviewItem) => {
    const viewParam = requestedView ? `&view=${view}` : "";
    router.replace(`/queue?item=${item.id}${viewParam}`, { scroll: false });
    if (isMobile) setMobilePane("content");
  };

  const changeView = (nextView: QueueView) => {
    const firstItem = items.find((item) => matchesView(item, nextView));
    router.replace(`/queue${firstItem ? `?item=${firstItem.id}&view=${nextView}` : `?view=${nextView}`}`, { scroll: false });
  };
  const processing = selectedItem?.status === "processing" || actions.rerunMutation.isPending;
  const completed = selectedItem?.status === "approved" || selectedItem?.status === "rejected";
  const analysisFailed = selectedItem?.status === "failed";
  const nextActiveItem = items.find((item) => item.id !== selectedItem?.id && matchesView(item, "active"));
  const hasSearch = Boolean(deferredSearch.trim());

  const updateStatus = (status: "approved" | "rejected") => {
    if (!selectedItem) return;
    actions.statusMutation.mutate(status, {
      onSuccess: () => notifications.show({ color: status === "approved" ? "teal" : "red", icon: status === "approved" ? <IconCheck size={16} /> : <IconX size={16} />, title: status === "approved" ? "Review approved" : "Review rejected", message: `${selectedItem.reference} has been moved to completed reviews.` }),
      onError: () => notifications.show({ color: "red", title: "Action failed", message: "The review was not updated. Please try again." }),
    });
  };

  const confirmReject = () => modals.openConfirmModal({
    title: "Reject AI analysis?",
    children: <Text size="sm" c="dimmed">This item will leave the active queue. You can still find it under completed reviews.</Text>,
    labels: { confirm: "Reject analysis", cancel: "Cancel" },
    confirmProps: { color: "red" },
    onConfirm: () => updateStatus("rejected"),
  });

  const confirmRerun = () => {
    if (!selectedItem) return;
    modals.openConfirmModal({
      title: "Re-run AI analysis?",
      children: <Text size="sm" c="dimmed">The current structured result will be replaced with a newly generated analysis.</Text>,
      labels: { confirm: "Re-run analysis", cancel: "Cancel" },
      confirmProps: { color: "violet", leftSection: <IconRefresh size={15} /> },
      onConfirm: () => actions.rerunMutation.mutate(selectedItem, {
        onSuccess: () => notifications.show({ color: "violet", title: "Analysis completed", message: "The structured result has been refreshed." }),
        onError: () => notifications.show({ color: "red", title: "Analysis failed", message: "The AI request could not be completed." }),
      }),
    });
  };

  const saveAnalysis = (input: EditAnalysisInput) => {
    if (!selectedItem?.analysis) return;
    actions.analysisMutation.mutate({
      ...selectedItem.analysis,
      summary: input.summary,
      category: input.category,
      sentiment: input.sentiment,
      riskLevel: input.riskLevel,
      detectedIssues: input.detectedIssuesText.split("\n").map((issue) => issue.trim()).filter(Boolean),
      suggestedAction: input.suggestedAction,
      generatedAt: new Date().toISOString(),
    }, {
      onSuccess: () => { setEditOpen(false); notifications.show({ color: "violet", title: "Analysis updated", message: "Your reviewed result is now the source of truth." }); },
      onError: () => notifications.show({ color: "red", title: "Changes not saved", message: "Please try again." }),
    });
  };

  useHotkeys([
    ["j", (event) => {
      if (shortcutIsBlocked(event) || !visibleItems.length || assistantOpen || editOpen) return;
      const index = Math.max(0, visibleItems.findIndex((item) => item.id === selectedItem?.id));
      selectItem(visibleItems[Math.max(index - 1, 0)]);
    }],
    ["k", (event) => {
      if (shortcutIsBlocked(event) || !visibleItems.length || assistantOpen || editOpen) return;
      const index = Math.max(0, visibleItems.findIndex((item) => item.id === selectedItem?.id));
      selectItem(visibleItems[Math.min(index + 1, visibleItems.length - 1)]);
    }],
    ["a", (event) => {
      if (!shortcutIsBlocked(event) && selectedItem?.analysis && !completed && !processing && !assistantOpen && !editOpen) updateStatus("approved");
    }],
    ["e", (event) => { if (!shortcutIsBlocked(event) && selectedItem?.analysis && !completed && !processing) setEditOpen(true); }],
    ["x", (event) => { if (!shortcutIsBlocked(event) && selectedItem?.analysis && !completed && !processing) confirmReject(); }],
    ["r", (event) => { if (!shortcutIsBlocked(event) && selectedItem && !completed && !processing && selectedItem.status !== "pending") confirmRerun(); }],
    ["Escape", () => { setAssistantOpen(false); setEditOpen(false); }],
  ], ["INPUT", "TEXTAREA", "SELECT"], false);

  if (isError) return <Box p="xl"><Alert color="red" title="The review workspace could not be loaded"><Button mt="sm" size="xs" variant="light" onClick={() => refetch()}>Try again</Button></Alert></Box>;

  return (
    <Box className={classes.workspace}>
      <Box className={`${classes.queuePanel} ${mobilePane === "queue" ? classes.mobilePaneActive : ""}`}>
        <Box className={classes.queueToolbar}>
          <Group justify="space-between" mb="sm">
            <Box><Title order={2} size="md">Review queue</Title><Text size="10px" c="gray.6" mt={2}>{items.filter((item) => matchesView(item, "active")).length} items awaiting a decision</Text></Box>
            <Menu position="bottom-end" width={190}><Menu.Target><ActionIcon variant="subtle" color="gray" aria-label="Queue options"><IconDots size={18} /></ActionIcon></Menu.Target><Menu.Dropdown><Menu.Label>Queue</Menu.Label><Menu.Item leftSection={<IconRefresh size={14} />} onClick={() => refetch()}>Refresh items</Menu.Item><Menu.Item leftSection={<IconFilter size={14} />}>Advanced filters</Menu.Item></Menu.Dropdown></Menu>
          </Group>
          <TextInput value={search} onChange={(event) => setSearch(event.currentTarget.value)} size="xs" placeholder="Search reviews…" leftSection={<IconSearch size={14} />} rightSection={search ? <ActionIcon size="xs" variant="subtle" color="gray" onClick={() => setSearch("")} aria-label="Clear review search"><IconX size={12} /></ActionIcon> : null} />
          <SegmentedControl mt="sm" size="xs" fullWidth value={view} onChange={(value) => changeView(value as QueueView)} data={[{ label: "Active", value: "active" }, { label: "Flagged", value: "flagged" }, { label: "Done", value: "completed" }]} />
        </Box>
        <ScrollArea className={classes.queueScroll} type="auto">
          {isLoading ? <Stack p="sm" gap="xs">{Array.from({ length: 7 }).map((_, index) => <Skeleton key={index} h={82} radius="md" />)}</Stack> : visibleItems.length ? visibleItems.map((item) => <ReviewRow key={item.id} item={item} selected={selectedItem?.id === item.id} onSelect={() => selectItem(item)} />) : hasSearch ? <Stack align="center" px="lg" py={70}><IconSearch size={24} color="#5c6373" /><Text size="xs" fw={600}>No reviews match your search.</Text><Button size="compact-xs" variant="subtle" onClick={() => setSearch("")}>Clear search</Button></Stack> : <Stack align="center" px="lg" py={70}><IconInbox size={24} color="#5c6373" /><Text size="xs" fw={600}>There are no reviews waiting for a decision.</Text>{view !== "active" && <Button size="compact-xs" variant="subtle" onClick={() => changeView("active")}>Show active reviews</Button>}</Stack>}
        </ScrollArea>
        <Group justify="space-between" className={classes.queueFooter}><Text size="10px" c="gray.6">J / K to navigate</Text><Text size="10px" c="gray.6">{visibleItems.length} shown</Text></Group>
      </Box>

      <Box className={`${classes.contentPanel} ${mobilePane === "content" ? classes.mobilePaneActive : ""}`}>
        {selectedItem ? <>
          <PanelHeader eyebrow="Original content" title={selectedItem.title} action={<Group gap={4}><ActionIcon hiddenFrom="sm" variant="subtle" color="gray" onClick={() => setMobilePane("queue")} aria-label="Back to queue"><IconArrowLeft size={17} /></ActionIcon><Tooltip label="Inspect AI analysis"><ActionIcon variant="subtle" color="violet" onClick={() => isMobile ? setMobilePane("analysis") : router.push(`/analyses/${selectedItem.id}`)} aria-label="Open AI analysis"><IconArrowRight size={17} /></ActionIcon></Tooltip></Group>} />
          <ScrollArea className={classes.panelScroll} type="auto">
            <Box className={classes.contentBody}>
              <Group justify="space-between" align="flex-start" gap="md">
                <Group gap="sm" wrap="nowrap"><Avatar size={34} radius="xl" color="grape">{selectedItem.customerName?.split(" ").map((word) => word[0]).slice(0, 2).join("")}</Avatar><Box><Text size="xs" fw={650}>{selectedItem.customerName ?? "Anonymous submitter"}</Text><Text size="10px" c="gray.6">{sourceLabels[selectedItem.source]} · {selectedItem.reference}</Text></Box></Group>
                <Badge size="xs" color={statusColors[selectedItem.status]} variant="light">{statusLabels[selectedItem.status]}</Badge>
              </Group>
              <Divider my="xl" color="#2a2f3d" />
              <Text size="xs" fw={650} mb="md">{selectedItem.title}</Text>
              <Text className={classes.sourceText}>{selectedItem.content}</Text>
              <AccountContextBlock item={selectedItem} />
              <Box className={classes.metadataBlock}>
                <Group justify="space-between"><Text size="10px" c="gray.6">Assigned reviewer</Text><Group gap={6}><Avatar size={18} color="indigo">{selectedItem.assignee?.initials ?? "—"}</Avatar><Text size="10px" fw={600}>{selectedItem.assignee?.name ?? "Unassigned"}</Text></Group></Group>
                <Group justify="space-between" mt="sm"><Text size="10px" c="gray.6">Received</Text><Text size="10px" ff="monospace" c="gray.4">{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(selectedItem.createdAt))}</Text></Group>
              </Box>
            </Box>
          </ScrollArea>
        </> : <EmptySelection />}
      </Box>

      <Box className={`${classes.analysisPanel} ${mobilePane === "analysis" ? classes.mobilePaneActive : ""}`}>
        {selectedItem ? <>
          <PanelHeader eyebrow="AI analysis" title={selectedItem.analysis ? `Structured result · ${selectedItem.analysis.model ?? "AI model"}` : "Awaiting analysis"} action={<Group gap={4}><ActionIcon hiddenFrom="sm" variant="subtle" color="gray" onClick={() => setMobilePane("content")} aria-label="Back to original content"><IconArrowLeft size={17} /></ActionIcon><Tooltip label="Ask contextual AI"><ActionIcon variant="subtle" color="violet" aria-label="Ask AI" onClick={() => setAssistantOpen(true)}><IconMessageCircle size={17} /></ActionIcon></Tooltip><Menu position="bottom-end"><Menu.Target><ActionIcon variant="subtle" color="gray" aria-label="Analysis options"><IconDots size={17} /></ActionIcon></Menu.Target><Menu.Dropdown><Menu.Item leftSection={<IconRefresh size={14} />} rightSection={<ShortcutKey>R</ShortcutKey>} aria-keyshortcuts="R" onClick={confirmRerun}>Re-run analysis</Menu.Item><Menu.Item leftSection={<IconEdit size={14} />} rightSection={<ShortcutKey>E</ShortcutKey>} aria-keyshortcuts="E" onClick={() => setEditOpen(true)}>Edit analysis</Menu.Item></Menu.Dropdown></Menu></Group>} />
          <ScrollArea className={classes.panelScroll} type="auto">
            {processing ? <Stack align="center" justify="center" mih={500} px="xl"><Loader color="violet" type="dots" /><Text size="sm" fw={600}>Analyzing source content</Text><Text size="xs" c="gray.6" ta="center">Extracting intent, risk signals and the recommended next action.</Text></Stack> : analysisFailed ? <Stack className={classes.analysisBody} gap="lg"><Alert color="red" icon={<IconAlertTriangle size={17} />} title="Analysis could not be completed">The source content is still available. Retry the analysis to generate a new structured result.</Alert><Button size="xs" variant="light" color="violet" leftSection={<IconRefresh size={14} />} onClick={confirmRerun}>Retry analysis</Button></Stack> : selectedItem.analysis ? <Stack className={classes.analysisBody} gap="lg">
              {selectedItem.analysis.confidence < 0.75 && <Alert color="yellow" icon={<IconAlertTriangle size={17} />} title="Low-confidence result">Review the classification and suggested action carefully.</Alert>}
              <Box><Text className={classes.fieldLabel}>Summary</Text><Text size="xs" lh={1.65} c="gray.3">{selectedItem.analysis.summary}</Text></Box>
              <Divider color="#2a2f3d" />
              <Box className={classes.analysisGrid}>
                <Box><Text className={classes.fieldLabel}>Category</Text><Text size="xs" fw={650}>{categoryLabels[selectedItem.analysis.category]}</Text></Box>
                <Box><Text className={classes.fieldLabel}>Risk</Text><Badge size="sm" variant="light" color={selectedItem.analysis.riskLevel === "high" ? "red" : selectedItem.analysis.riskLevel === "medium" ? "yellow" : "teal"}>{riskLabels[selectedItem.analysis.riskLevel]}</Badge></Box>
                <Box><Text className={classes.fieldLabel}>Sentiment</Text><Text size="xs" fw={650} tt="capitalize">{selectedItem.analysis.sentiment}</Text></Box>
              </Box>
              <Box><Text className={classes.fieldLabel}>Detected issues</Text><Group gap={6}>{selectedItem.analysis.detectedIssues.map((issue) => <Badge key={issue} variant="outline" color="gray" size="sm" tt="none">{issue}</Badge>)}</Group></Box>
              {selectedItem.analysis.signals?.length ? <Accordion variant="contained" radius="md" className={classes.explainability}>
                <Accordion.Item value="signals">
                  <Accordion.Control icon={<IconQuote size={15} />}><Box><Text size="xs" fw={650}>Why this result?</Text><Text size="10px" c="gray.6" mt={2}>{selectedItem.analysis.signals.length} source signals</Text></Box></Accordion.Control>
                  <Accordion.Panel><Stack gap="sm">{selectedItem.analysis.signals.map((signal, index) => <Group key={`${signal.text}-${index}`} align="flex-start" gap="sm" wrap="nowrap"><Text c="violet.4" size="xs" aria-hidden>•</Text><Box><Text size="xs" c="gray.3" lh={1.55}>“{signal.text}”</Text>{signal.type && <Text size="9px" c="gray.6" tt="uppercase" mt={2}>{signal.type} evidence</Text>}</Box></Group>)}</Stack></Accordion.Panel>
                </Accordion.Item>
              </Accordion> : null}
              <Box className={classes.suggestionBlock}><Group align="flex-start" gap="sm" wrap="nowrap"><ThemeIcon color="violet" variant="light" size={28}><IconSparkles size={15} /></ThemeIcon><Box><Text className={classes.fieldLabel}>Suggested action</Text><Text size="xs" lh={1.55} c="gray.2">{selectedItem.analysis.suggestedAction}</Text></Box></Group></Box>
              <Box><Group justify="space-between" mb={7}><Text size="10px" c="gray.6">Model confidence</Text><Text size="xs" fw={700} ff="monospace">{Math.round(selectedItem.analysis.confidence * 100)}%</Text></Group><Progress value={selectedItem.analysis.confidence * 100} color={selectedItem.analysis.confidence < 0.75 ? "yellow" : "violet"} size={5} /></Box>
            </Stack> : <Stack align="center" justify="center" mih={500} px="xl"><ThemeIcon size={48} radius="xl" variant="light" color="violet"><IconSparkles size={22} /></ThemeIcon><Text size="sm" fw={600}>Ready for analysis</Text><Text size="xs" c="gray.6" ta="center">Generate a schema-validated AI recommendation for this item.</Text><Button size="xs" leftSection={<IconSparkles size={14} />} onClick={confirmRerun}>Run analysis</Button></Stack>}
          </ScrollArea>
          <Box className={classes.actionBar}>
            {analysisFailed ? <Group justify="space-between" wrap="nowrap"><Group gap="xs"><IconAlertTriangle size={17} color="#ff8787" /><Text size="xs" fw={600}>Analysis failed</Text></Group><Button size="xs" variant="subtle" color="violet" leftSection={<IconRefresh size={14} />} onClick={confirmRerun}>Retry</Button></Group> : completed ? <Group justify="space-between" wrap="nowrap"><Group gap="xs"><IconCircleCheck size={17} color={selectedItem.status === "approved" ? "#38d9a9" : "#ff8787"} /><Text size="xs" fw={600}>{selectedItem.status === "approved" ? "Review approved" : "Review rejected"}</Text></Group>{nextActiveItem && <Button size="xs" variant="subtle" color="violet" rightSection={<IconArrowRight size={14} />} onClick={() => selectItem(nextActiveItem)}>Next review</Button>}</Group> : <>
              <Group gap={7}><Button size="xs" variant="subtle" color="gray" leftSection={<IconEdit size={14} />} rightSection={<ShortcutKey>E</ShortcutKey>} aria-keyshortcuts="E" onClick={() => setEditOpen(true)} disabled={processing}>Edit</Button><Button size="xs" variant="subtle" color="red" leftSection={<IconX size={14} />} rightSection={<ShortcutKey>X</ShortcutKey>} aria-keyshortcuts="X" onClick={confirmReject} disabled={processing}>Reject</Button></Group>
              <Button size="xs" color="violet" leftSection={<IconCheck size={14} />} rightSection={<ShortcutKey>A</ShortcutKey>} aria-keyshortcuts="A" onClick={() => updateStatus("approved")} loading={actions.statusMutation.isPending} disabled={processing || !selectedItem.analysis}>Approve</Button>
            </>}
          </Box>
        </> : <EmptySelection />}
      </Box>
      {selectedItem?.analysis && <EditAnalysisDialog open={editOpen} analysis={selectedItem.analysis} saving={actions.analysisMutation.isPending} onClose={() => setEditOpen(false)} onSave={saveAnalysis} />}
      {selectedItem && <AssistantPanel item={selectedItem} open={assistantOpen} onClose={() => setAssistantOpen(false)} />}
    </Box>
  );
}
