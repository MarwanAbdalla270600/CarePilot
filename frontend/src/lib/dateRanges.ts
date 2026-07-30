function toKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function todayRange(): { dateFrom: string; dateTo: string } {
  const key = toKey(new Date());
  return { dateFrom: key, dateTo: key };
}

export function thisWeekRange(): { dateFrom: string; dateTo: string } {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { dateFrom: toKey(start), dateTo: toKey(end) };
}

export function thisMonthRange(): { dateFrom: string; dateTo: string } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { dateFrom: toKey(start), dateTo: toKey(end) };
}
