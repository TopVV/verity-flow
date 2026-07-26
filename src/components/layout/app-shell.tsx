"use client";

import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ActionIcon, Avatar, Badge, Box, Group, Kbd, Text, Tooltip } from "@mantine/core";
import { IconActivity, IconCommand, IconHelp, IconSparkles } from "@tabler/icons-react";
import { Spotlight } from "@mantine/spotlight";
import { ReviewCommandPalette } from "@/features/command-palette/components/review-command-palette";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const workspaceActive = pathname.startsWith("/queue") || pathname.startsWith("/analyses");

  return (
    <Box mih="100dvh" bg="#0d1017">
      <Box
        component="header"
        h={54}
        px={{ base: 14, sm: 20 }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid #292e3c",
          background: "rgba(17, 21, 30, 0.94)",
          backdropFilter: "blur(16px)",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <Group gap="md" wrap="nowrap">
          <Group gap={9} wrap="nowrap">
            <Box
              w={28}
              h={28}
              style={{ display: "grid", placeItems: "center", borderRadius: 8, background: "linear-gradient(145deg, #7950f2, #5f3dc4)", boxShadow: "0 6px 20px rgba(112,72,232,.28)" }}
            >
              <IconSparkles size={15} stroke={1.8} />
            </Box>
            <Text fw={700} size="sm" visibleFrom="xs" style={{ letterSpacing: "-.02em" }}>VerityFlow</Text>
          </Group>
          <Box h={20} w={1} bg="#303544" visibleFrom="sm" />
          <Group gap={5} visibleFrom="sm">
            <Text component={Link} href="/queue" size="xs" fw={workspaceActive ? 650 : 500} c={workspaceActive ? "gray.1" : "gray.5"} px={9} py={6} style={{ borderRadius: 6, background: workspaceActive ? "#252a38" : "transparent" }}>Reviews</Text>
            <Text component={Link} href="/analytics" size="xs" fw={pathname.startsWith("/analytics") ? 650 : 500} c={pathname.startsWith("/analytics") ? "gray.1" : "gray.5"} px={9} py={6} style={{ borderRadius: 6, background: pathname.startsWith("/analytics") ? "#252a38" : "transparent" }}>Analytics</Text>
          </Group>
        </Group>

        <Group gap={8} wrap="nowrap">
          <Box
            component="button"
            type="button"
            onClick={() => Spotlight.open()}
            visibleFrom="sm"
            px={10}
            h={32}
            c="gray.5"
            style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid #303645", borderRadius: 7, background: "#171b25", cursor: "pointer" }}
          >
            <IconCommand size={14} />
            <Text size="xs">Search or run a command</Text>
            <Kbd size="xs" bg="#252a38" c="gray.4">⌘ K</Kbd>
          </Box>
          <Badge size="sm" variant="light" color="violet" leftSection={<IconActivity size={11} />}>AI online</Badge>
          <Tooltip label="Help and shortcuts"><ActionIcon variant="subtle" color="gray" aria-label="Help"><IconHelp size={17} /></ActionIcon></Tooltip>
          <Avatar size={29} radius="xl" color="violet">MC</Avatar>
        </Group>
      </Box>
      <Box component="main">{children}</Box>
      <Suspense fallback={null}>
        <ReviewCommandPalette />
      </Suspense>
    </Box>
  );
}
