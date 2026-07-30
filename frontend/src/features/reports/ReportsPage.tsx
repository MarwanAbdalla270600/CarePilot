import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { StatCard } from "../../components/ui/StatCard";
import { cn } from "../../components/ui/cn";
import { thisMonthRange, thisWeekRange, todayRange } from "../../lib/dateRanges";
import { formatCurrency, formatDateShort } from "../../lib/formatters";
import { useAsync } from "../../lib/useAsync";
import { categoricalPalette } from "../../theme/colors";
import { reportsApi } from "./api";
import { BusiestHoursHeatmap } from "./components/BusiestHoursHeatmap";

type QuickFilter = "today" | "thisWeek" | "thisMonth" | "custom";

export function ReportsPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const [quickFilter, setQuickFilter] = useState<QuickFilter>("thisMonth");
  const [range, setRange] = useState(thisMonthRange());

  function applyQuickFilter(filter: QuickFilter) {
    setQuickFilter(filter);
    if (filter === "today") setRange(todayRange());
    else if (filter === "thisWeek") setRange(thisWeekRange());
    else if (filter === "thisMonth") setRange(thisMonthRange());
  }

  const summary = useAsync(() => reportsApi.getSummary(range), [range]);
  const dailyRevenue = useAsync(() => reportsApi.getDailyRevenue(range), [range]);
  const newVsReturning = useAsync(() => reportsApi.getNewVsReturning(range), [range]);
  const paymentMethods = useAsync(() => reportsApi.getPaymentMethods(range), [range]);
  const busiestHours = useAsync(() => reportsApi.getBusiestHours(range), [range]);

  const quickFilters: { key: QuickFilter; label: string }[] = [
    { key: "today", label: t("common.today") },
    { key: "thisWeek", label: t("common.thisWeek") },
    { key: "thisMonth", label: t("common.thisMonth") },
    { key: "custom", label: t("common.custom") },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">{t("reports.title")}</h1>
        <Button
          variant="secondary"
          onClick={() => navigate(`/reports/print?dateFrom=${range.dateFrom}&dateTo=${range.dateTo}`)}
        >
          {t("reports.printReport")}
        </Button>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex gap-1 rounded-md ring-1 ring-inset ring-slate-300">
            {quickFilters.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => applyQuickFilter(key)}
                className={cn(
                  "min-h-10 px-3 text-sm font-medium first:rounded-s-md last:rounded-e-md",
                  quickFilter === key ? "bg-blue-600 text-white" : "bg-white text-slate-600",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={range.dateFrom}
              onChange={(e) => {
                setQuickFilter("custom");
                setRange((r) => ({ ...r, dateFrom: e.target.value }));
              }}
            />
            <span className="text-slate-400">–</span>
            <Input
              type="date"
              value={range.dateTo}
              onChange={(e) => {
                setQuickFilter("custom");
                setRange((r) => ({ ...r, dateTo: e.target.value }));
              }}
            />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("reports.totalPatients")} value={summary.data?.totalPatients ?? "—"} />
        <StatCard
          label={t("reports.totalRevenue")}
          value={summary.data ? formatCurrency(summary.data.totalRevenue, i18n.language) : "—"}
        />
        <StatCard
          label={t("reports.dailyAverageRevenue")}
          value={summary.data ? formatCurrency(summary.data.dailyAverageRevenue, i18n.language) : "—"}
        />
        <StatCard
          label={t("reports.attendanceVsNoShow")}
          value={
            summary.data
              ? `${summary.data.attendanceRate.toFixed(0)}% / ${summary.data.noShowRate.toFixed(0)}%`
              : "—"
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-base font-semibold text-slate-900">{t("reports.dailyRevenueChart")}</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyRevenue.data ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" tickFormatter={(v) => formatDateShort(String(v), i18n.language)} tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} width={40} />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value), i18n.language)}
                  labelFormatter={(v) => formatDateShort(String(v), i18n.language)}
                />
                <Bar dataKey="revenue" fill={categoricalPalette[0]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold text-slate-900">{t("reports.newVsReturningChart")}</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={newVsReturning.data ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" tickFormatter={(v) => formatDateShort(String(v), i18n.language)} tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} width={30} allowDecimals={false} />
                <Tooltip labelFormatter={(v) => formatDateShort(String(v), i18n.language)} />
                <Legend
                  formatter={(value) =>
                    value === "newPatients" ? t("reports.newPatients") : t("reports.returningPatients")
                  }
                />
                <Bar dataKey="newPatients" fill={categoricalPalette[0]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="returningPatients" fill={categoricalPalette[1]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold text-slate-900">{t("reports.paymentMethodsChart")}</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentMethods.data ?? []}
                  dataKey="count"
                  nameKey="paymentMethod"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {(paymentMethods.data ?? []).map((entry, i) => (
                    <Cell key={entry.paymentMethod} fill={categoricalPalette[i % categoricalPalette.length]} />
                  ))}
                </Pie>
                <Legend formatter={(value) => t(`payments.methodOptions.${String(value)}`)} />
                <Tooltip formatter={(value, name) => [String(value), t(`payments.methodOptions.${String(name)}`)]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold text-slate-900">{t("reports.busiestHoursChart")}</h2>
          <BusiestHoursHeatmap data={busiestHours.data ?? []} />
        </Card>
      </div>
    </div>
  );
}
