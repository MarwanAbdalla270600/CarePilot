import { sequentialBluePalette } from "../../../theme/colors";
import type { HourCount } from "../api";

interface BusiestHoursHeatmapProps {
  data: HourCount[];
}

export function BusiestHoursHeatmap({ data }: BusiestHoursHeatmapProps) {
  const byHour = new Map(data.map((d) => [d.hour, d.count]));
  const max = Math.max(1, ...data.map((d) => d.count));

  function colorFor(count: number): string {
    if (count === 0) return "#f1f5f9";
    const ratio = count / max;
    const idx = Math.min(sequentialBluePalette.length - 1, Math.floor(ratio * (sequentialBluePalette.length - 1)) + 1);
    return sequentialBluePalette[idx] ?? sequentialBluePalette[sequentialBluePalette.length - 1]!;
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex min-w-[720px] gap-1">
        {Array.from({ length: 24 }, (_, hour) => {
          const count = byHour.get(hour) ?? 0;
          return (
            <div key={hour} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="h-16 w-full rounded"
                style={{ backgroundColor: colorFor(count) }}
                title={`${hour}:00 — ${count}`}
              />
              <span className="text-[10px] text-slate-500">{hour}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
