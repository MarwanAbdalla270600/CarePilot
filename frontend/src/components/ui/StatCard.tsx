import type { ReactNode } from "react";
import { Card } from "./Card";
import { cn } from "./cn";

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  accentClassName?: string;
}

export function StatCard({ label, value, icon, accentClassName }: StatCardProps) {
  return (
    <Card className="flex items-center gap-4">
      {icon && (
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg",
            accentClassName ?? "bg-blue-50 text-blue-600",
          )}
        >
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-semibold text-slate-900">{value}</p>
      </div>
    </Card>
  );
}
