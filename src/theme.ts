// Central design tokens ported from the original Tailwind / shadcn theme.

export const colors = {
  // Brand
  cyan: "#005aff",
  orange: "#ffa500",

  // Surfaces
  screenBg: "#f3f4f6", // gray-100
  white: "#ffffff",

  // Text
  foreground: "#111827",
  mutedForeground: "#6b7280",

  // Neutrals
  muted: "#f3f4f6",
  mutedSoft: "#f8fafc",
  border: "#e5e7eb",

  // Status
  red: "#ef4444",
  redText: "#dc2626",
  redBg: "#fef2f2",
  redBorder: "#fecaca",
  orangeBg: "#fff7ed",
  orangeBorder: "#fed7aa",
  orangeText: "#ea580c",
  sky: "#38bdf8",
  skyText: "#0284c7",
  skyBg: "#f0f9ff",
} as const;

export const brandGradient = {
  colors: [colors.cyan, colors.orange] as [string, string],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
};

// Severity styling used by the detection list and analysis result.
export const severityConfig = {
  info: { color: colors.sky, bg: "#f0f9ff", border: "#bae6fd", badge: "Note", badgeText: colors.skyText, badgeBg: "#e0f2fe" },
  normal: { color: colors.cyan, bg: "#5cc8f01a", border: "#5cc8f040", badge: "Healthy", badgeText: colors.cyan, badgeBg: "#5cc8f01a" },
  warning: { color: colors.orange, bg: "#fff7ed", border: "#fed7aa", badge: "Attention", badgeText: colors.orange, badgeBg: "#ffedd5" },
  critical: { color: colors.red, bg: "#fef2f2", border: "#fecaca", badge: "Review", badgeText: colors.redText, badgeBg: "#fee2e2" },
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};
