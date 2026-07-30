/**
 * Single source of truth for status colors and chart palette hex values — imported by both
 * Tailwind-class-driven badges and Recharts `fill` props so they never drift apart.
 * See AI_CONTEXT.md §7.
 */

export const semanticColors = {
  good: "#0ca30c",
  warning: "#d97706",
  critical: "#d03b3b",
  muted: "#898781",
  info: "#2a78d6",
} as const;

export const appointmentStatusColors: Record<string, string> = {
  booked: semanticColors.info,
  attended: semanticColors.good,
  no_show: semanticColors.critical,
  cancelled: semanticColors.muted,
};

export const invoiceStatusColors: Record<string, string> = {
  paid: semanticColors.good,
  partial: semanticColors.warning,
  unpaid: semanticColors.critical,
};

export const appointmentStatusBadgeClasses: Record<string, string> = {
  booked: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20",
  attended: "bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20",
  no_show: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20",
  cancelled: "bg-stone-100 text-stone-600 ring-1 ring-inset ring-stone-500/20",
};

export const invoiceStatusBadgeClasses: Record<string, string> = {
  paid: "bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20",
  partial: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20",
  unpaid: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20",
};

/** Fixed-order categorical palette — identity by series, never re-painted when a filter
 * changes how many series are visible. */
export const categoricalPalette = ["#2a78d6", "#d97706", "#0891b2", "#7c3aed", "#be185d"];

/** Sequential blue ramp for the busiest-hours heatmap, light to dark. */
export const sequentialBluePalette = [
  "#eff6ff",
  "#bfdbfe",
  "#93c5fd",
  "#60a5fa",
  "#3b82f6",
  "#2563eb",
  "#1d4ed8",
];
