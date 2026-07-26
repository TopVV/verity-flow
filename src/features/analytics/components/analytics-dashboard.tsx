"use client";

import Link from "next/link";
import { Alert, Badge, Box, Button, Group, Paper, Progress, SimpleGrid, Skeleton, Stack, Table, Text, ThemeIcon, Title } from "@mantine/core";
import { IconArrowRight, IconChartBar, IconCheck, IconFlag, IconRefresh, IconSparkles, IconTarget } from "@tabler/icons-react";
import { useReviewItems } from "@/features/analysis-queue/hooks/use-review-items";
import { buildAnalyticsSnapshot } from "@/features/analytics/selectors";
import { categoryLabels, riskLabels, statusLabels } from "@/features/analysis-queue/labels";

const analyticsQuery = { search: "", status: "all" as const, category: "all" as const, risk: "all" as const, sortBy: "createdAt" as const, sortDirection: "desc" as const, page: 0, pageSize: 100 };
const categoryColors = ["violet", "indigo", "cyan", "teal", "grape", "gray"];
const statusColors = { needs_review: "yellow", processing: "violet", pending: "gray", approved: "teal", rejected: "red", failed: "red" } as const;

function Metric({ label, value, context, icon }: { label: string; value: string; context: string; icon: React.ReactNode }) {
  return <Box py="md" style={{ borderTop: "1px solid #303645" }}><Group justify="space-between" align="flex-start"><Box><Text size="10px" c="gray.6" fw={700} tt="uppercase" style={{ letterSpacing: ".08em" }}>{label}</Text><Text size="28px" fw={680} mt={7} style={{ letterSpacing: "-.04em" }}>{value}</Text><Text size="10px" c="gray.6" mt={4}>{context}</Text></Box><ThemeIcon variant="light" color="violet" size={34}>{icon}</ThemeIcon></Group></Box>;
}

export function AnalyticsDashboard() {
  const { data, isLoading, isError, refetch } = useReviewItems(analyticsQuery);
  if (isLoading) return <SimpleGrid cols={{ base: 1, md: 2 }} p="xl">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} h={180} />)}</SimpleGrid>;
  if (isError) return <Box p="xl"><Alert color="red" title="Analytics could not be loaded"><Button mt="sm" size="xs" onClick={() => refetch()}>Try again</Button></Alert></Box>;
  const snapshot = buildAnalyticsSnapshot(data?.items ?? []);

  return <Box maw={1320} mx="auto" px={{ base: "md", sm: "xl" }} py="xl">
    <Group justify="space-between" align="flex-end" mb={32}><Box><Group gap="sm"><Title order={1} size="xl">Review intelligence</Title><Badge color="violet" variant="light" leftSection={<IconSparkles size={11} />}>Demo dataset</Badge></Group><Text size="sm" c="gray.6" mt={7}>Decision quality, review throughput and model confidence.</Text></Box><Button variant="default" size="xs" leftSection={<IconRefresh size={14} />} onClick={() => refetch()}>Refresh</Button></Group>
    <SimpleGrid cols={{ base: 2, lg: 4 }} spacing="xl" mb={34}>
      <Metric label="Processed" value={String(snapshot.analyzedItems)} context={`${snapshot.analyzedItems} of ${snapshot.totalItems} received`} icon={<IconChartBar size={17} />} />
      <Metric label="Approval rate" value={`${Math.round(snapshot.approvalRate * 100)}%`} context={`${snapshot.approvedItems} of ${snapshot.completedDecisions} decisions`} icon={<IconCheck size={17} />} />
      <Metric label="Flagged" value={String(snapshot.flaggedItems)} context="High-risk analyses" icon={<IconFlag size={17} />} />
      <Metric label="Avg. confidence" value={`${Math.round(snapshot.averageConfidence * 100)}%`} context={`Across ${snapshot.analyzedItems} analyses`} icon={<IconTarget size={17} />} />
    </SimpleGrid>

    <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
      <Paper withBorder p="lg" bg="#151923" style={{ borderColor: "#292e3c" }}><Text fw={650} size="sm">Category distribution</Text><Text size="10px" c="gray.6" mt={3}>Share of analyzed items by primary classification</Text><Stack mt="xl" gap="lg">{snapshot.categories.map((item, index) => <Box key={item.category}><Group justify="space-between" mb={7}><Group gap={7}><Box w={7} h={7} bg={`var(--mantine-color-${categoryColors[index]}-5)`} style={{ borderRadius: "50%" }} /><Text size="xs" fw={600}>{categoryLabels[item.category]}</Text></Group><Text size="10px" c="gray.6" ff="monospace">{item.count} · {Math.round(item.percentage)}%</Text></Group><Progress value={item.percentage} color={categoryColors[index]} size={5} /></Box>)}</Stack></Paper>
      <Paper withBorder p="lg" bg="#151923" style={{ borderColor: "#292e3c" }}><Text fw={650} size="sm">Risk profile</Text><Text size="10px" c="gray.6" mt={3}>Current analyzed queue by severity</Text><Stack mt="xl" gap="lg">{snapshot.risks.map((item) => <Box key={item.risk}><Group justify="space-between" mb={7}><Text size="xs" fw={600}>{riskLabels[item.risk]} risk</Text><Text size="10px" c="gray.6" ff="monospace">{item.count} items · {Math.round(item.percentage)}%</Text></Group><Progress value={item.percentage} color={item.risk === "high" ? "red" : item.risk === "medium" ? "yellow" : "teal"} size={8} /></Box>)}</Stack><Box mt={32} p="md" style={{ border: "1px solid #332f48", borderRadius: 8, background: "rgba(112,72,232,.07)" }}><Text size="10px" c="gray.6" tt="uppercase" fw={700}>Workflow distribution</Text><Group mt="md" gap={6}>{snapshot.statuses.filter((item) => item.count).map((item) => <Badge key={item.status} color={statusColors[item.status]} variant="light" size="sm">{statusLabels[item.status]} · {item.count}</Badge>)}</Group></Box></Paper>
    </SimpleGrid>

    <Paper withBorder mt="md" bg="#151923" style={{ borderColor: "#292e3c", overflow: "hidden" }}><Box px="lg" py="md" style={{ borderBottom: "1px solid #292e3c" }}><Text fw={650} size="sm">Recent decisions</Text><Text size="10px" c="gray.6" mt={3}>Latest human-reviewed AI results</Text></Box><Table verticalSpacing="sm" horizontalSpacing="lg" highlightOnHover><Table.Tbody>{snapshot.recentDecisions.map((item) => <Table.Tr key={item.id}><Table.Td><Text size="xs" fw={600}>{item.title}</Text><Text size="10px" c="gray.6">{item.reference} · {item.customerName}</Text></Table.Td><Table.Td><Badge size="xs" variant="light" color={statusColors[item.status]}>{statusLabels[item.status]}</Badge></Table.Td><Table.Td><Text size="xs" c="gray.5">{item.assignee?.name ?? "Unassigned"}</Text></Table.Td><Table.Td ta="right"><Button component={Link} href={`/queue?item=${item.id}`} variant="subtle" color="gray" size="compact-xs" rightSection={<IconArrowRight size={13} />}>Open</Button></Table.Td></Table.Tr>)}</Table.Tbody></Table></Paper>
  </Box>;
}
