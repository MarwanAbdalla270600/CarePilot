import type { ReactNode } from "react";

/** Wraps any table in a horizontally-scrolling container so it degrades gracefully on mobile
 * instead of overflowing/breaking the layout (AI_CONTEXT.md responsive conventions). */
export function TableContainer({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg ring-1 ring-slate-200">
      <table className="min-w-full divide-y divide-slate-200 text-sm">{children}</table>
    </div>
  );
}
