export type SupportedLanguage = "en" | "ar";

function locale(language: string): string {
  return language === "ar" ? "ar-EG" : "en-EG";
}

/** Formats a "YYYY-MM-DD" date string using the active language's locale, per AI_CONTEXT.md §7. */
export function formatDate(dateStr: string, language: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  return new Intl.DateTimeFormat(locale(language), { year: "numeric", month: "long", day: "numeric" }).format(date);
}

export function formatDateShort(dateStr: string, language: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  return new Intl.DateTimeFormat(locale(language), { year: "numeric", month: "2-digit", day: "2-digit" }).format(
    date,
  );
}

/** Formats "HH:mm:ss" (or "HH:mm") time strings using the active language's locale. */
export function formatTime(timeStr: string, language: string): string {
  const [hours = "0", minutes = "0"] = timeStr.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);
  return new Intl.DateTimeFormat(locale(language), { hour: "numeric", minute: "2-digit" }).format(date);
}

export function formatCurrency(amount: number, language: string): string {
  return new Intl.NumberFormat(locale(language), {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(value: number, language: string): string {
  return new Intl.NumberFormat(locale(language)).format(value);
}
