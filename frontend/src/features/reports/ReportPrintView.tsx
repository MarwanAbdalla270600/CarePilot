import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "../../components/ui/Button";
import { formatCurrency, formatDateShort } from "../../lib/formatters";
import { useAsync } from "../../lib/useAsync";
import { settingsApi } from "../settings/api";
import { categoricalPalette } from "../../theme/colors";
import { reportsApi } from "./api";

export function ReportPrintView() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dateFrom = searchParams.get("dateFrom") ?? "";
  const dateTo = searchParams.get("dateTo") ?? "";
  const range = { dateFrom, dateTo };

  const settings = useAsync(() => settingsApi.get(), []);
  const summary = useAsync(() => reportsApi.getSummary(range), [dateFrom, dateTo]);
  const dailyRevenue = useAsync(() => reportsApi.getDailyRevenue(range), [dateFrom, dateTo]);

  if (!settings.data || !summary.data) {
    return <div className="p-8 text-center text-slate-500">{t("common.loading")}</div>;
  }

  const s = settings.data;
  const sum = summary.data;

  return (
    <div className="mx-auto max-w-3xl p-6 sm:p-10">
      <div className="no-print mb-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={() => navigate(-1)}>
          {t("common.back")}
        </Button>
        <Button onClick={() => window.print()}>{t("common.print")}</Button>
      </div>

      <header className="mb-8 border-b border-slate-300 pb-6">
        <h1 className="text-xl font-bold text-slate-900">{s.clinic_name}</h1>
        <p className="text-sm text-slate-600">{s.doctor_name}</p>
        <p className="mt-2 text-sm text-slate-500">
          {t("reports.reportFor", { from: formatDateShort(dateFrom, i18n.language), to: formatDateShort(dateTo, i18n.language) })}
        </p>
      </header>

      <section className="mb-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
        <div>
          <p className="text-xs uppercase text-slate-500">{t("reports.totalPatients")}</p>
          <p className="text-lg font-semibold text-slate-900">{sum.totalPatients}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-slate-500">{t("reports.totalRevenue")}</p>
          <p className="text-lg font-semibold text-slate-900">{formatCurrency(sum.totalRevenue, i18n.language)}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-slate-500">{t("reports.dailyAverageRevenue")}</p>
          <p className="text-lg font-semibold text-slate-900">
            {formatCurrency(sum.dailyAverageRevenue, i18n.language)}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase text-slate-500">{t("reports.attendanceVsNoShow")}</p>
          <p className="text-lg font-semibold text-slate-900">
            {sum.attendanceRate.toFixed(0)}% / {sum.noShowRate.toFixed(0)}%
          </p>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          {t("reports.dailyRevenueChart")}
        </h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyRevenue.data ?? []}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="date" tickFormatter={(v) => formatDateShort(String(v), i18n.language)} tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} width={40} />
              <Tooltip formatter={(value) => formatCurrency(Number(value), i18n.language)} />
              <Bar dataKey="revenue" fill={categoricalPalette[0]} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
