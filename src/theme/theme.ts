import { createTheme, rem } from "@mantine/core";

export const theme = createTheme({
  primaryColor: "violet",
  primaryShade: { light: 6, dark: 5 },
  defaultRadius: "md",
  fontFamily: 'Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  fontFamilyMonospace: '"SFMono-Regular", Consolas, "Liberation Mono", monospace',
  headings: {
    fontFamily: 'Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontWeight: "650",
  },
  colors: {
    graphite: [
      "#f6f7f9",
      "#e7e9ee",
      "#cdd1da",
      "#a9afbd",
      "#7c8496",
      "#596174",
      "#41485a",
      "#2c3241",
      "#1b202c",
      "#11151e",
    ],
  },
  other: {
    shellBorder: "#292e3c",
    panelBackground: "#171b25",
    mutedBackground: "#121620",
  },
  components: {
    Button: {
      defaultProps: { radius: "md" },
      styles: { root: { fontWeight: 600, minHeight: rem(34) } },
    },
    ActionIcon: { defaultProps: { radius: "md" } },
    Paper: { defaultProps: { radius: "md" } },
    Modal: { defaultProps: { centered: true, overlayProps: { backgroundOpacity: 0.65, blur: 3 } } },
  },
});
