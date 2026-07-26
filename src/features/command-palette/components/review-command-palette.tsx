"use client";

import { Kbd } from "@mantine/core";
import {
  Spotlight,
  type SpotlightActionData,
  type SpotlightActionGroupData,
} from "@mantine/spotlight";
import {
  IconAlertTriangle,
  IconChartBar,
  IconCircleCheck,
  IconInbox,
  IconListCheck,
  IconSearch,
  IconUserSearch,
} from "@tabler/icons-react";
import { useRouter, useSearchParams } from "next/navigation";
import type { ReviewItem } from "@/domain/review-item/types";
import { useReviewItems } from "@/features/analysis-queue/hooks/use-review-items";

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

function isActive(item: ReviewItem) {
  return item.status !== "approved" && item.status !== "rejected";
}

export function ReviewCommandPalette() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data } = useReviewItems(allItemsQuery);
  const items = data?.items ?? [];
  const activeItems = items.filter(isActive);
  const currentId = searchParams.get("item");
  const currentIndex = activeItems.findIndex((item) => item.id === currentId);
  const nextItem = activeItems[currentIndex >= 0 ? Math.min(currentIndex + 1, activeItems.length - 1) : 0];

  const open = (href: string) => {
    Spotlight.close();
    router.push(href);
  };

  const navigation: SpotlightActionData[] = [
    {
      id: "navigation-reviews",
      label: "Reviews",
      description: "Open the review workspace",
      leftSection: <IconInbox size={17} />,
      onClick: () => open("/queue"),
    },
    {
      id: "navigation-analytics",
      label: "Analytics",
      description: "Review throughput and AI confidence",
      leftSection: <IconChartBar size={17} />,
      onClick: () => open("/analytics"),
    },
  ];

  const queueCommands: SpotlightActionData[] = [
    {
      id: "queue-active",
      label: "Active reviews",
      description: "Show reviews awaiting a decision",
      leftSection: <IconListCheck size={17} />,
      onClick: () => open("/queue?view=active"),
    },
    {
      id: "queue-flagged",
      label: "Flagged reviews",
      description: "Show active high-risk reviews",
      leftSection: <IconAlertTriangle size={17} />,
      onClick: () => open("/queue?view=flagged"),
    },
    {
      id: "queue-done",
      label: "Done reviews",
      description: "Show approved and rejected reviews",
      leftSection: <IconCircleCheck size={17} />,
      onClick: () => open("/queue?view=completed"),
    },
    ...(nextItem
      ? [{
          id: "queue-next",
          label: "Next review",
          description: `${nextItem.reference} · ${nextItem.title}`,
          leftSection: <IconInbox size={17} />,
          rightSection: <Kbd size="xs">K</Kbd>,
          onClick: () => open(`/queue?item=${nextItem.id}&view=active`),
        }]
      : []),
  ];

  const reviewActions: SpotlightActionData[] = items.map((item) => ({
    id: `review-${item.id}`,
    label: item.title,
    description: `${item.reference} · ${item.customerName ?? "Unknown account"}`,
    keywords: [item.id, item.reference, item.customerName ?? "", item.accountContext.plan],
    leftSection: <IconUserSearch size={17} />,
    onClick: () => open(`/queue?item=${item.id}`),
  }));

  const actions: SpotlightActionGroupData[] = [
    { group: "Navigation", actions: navigation },
    { group: "Queue commands", actions: queueCommands },
    { group: "Review search", actions: reviewActions },
  ];

  return (
    <Spotlight
      actions={actions}
      shortcut={["mod + K"]}
      limit={9}
      searchProps={{
        "aria-label": "Search reviews or run a command",
        leftSection: <IconSearch size={18} />,
        placeholder: "Search reviews or run a command…",
      }}
      nothingFound="No matching review or command"
      highlightQuery
      scrollAreaProps={{ mah: 440 }}
    />
  );
}
