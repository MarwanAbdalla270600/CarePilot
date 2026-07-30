import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { Pagination } from "../../components/ui/Pagination";
import { Select } from "../../components/ui/Select";
import { StatCard } from "../../components/ui/StatCard";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { TableContainer } from "../../components/ui/TableContainer";
import { CreditCardIcon } from "../../components/ui/icons";
import { formatCurrency, formatDateShort } from "../../lib/formatters";
import { useAsync } from "../../lib/useAsync";
import { invoicesApi, type Invoice, type InvoiceInput } from "./api";
import { InvoiceFormModal } from "./components/InvoiceFormModal";

const PAGE_SIZE = 10;
const STATUSES = ["paid", "partial", "unpaid"] as const;

interface LocationState {
  openCreate?: boolean;
  patientId?: number;
}

export function PaymentsListPage() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const locationState = location.state as LocationState | null;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(Boolean(locationState?.openCreate));
  const [editing, setEditing] = useState<Invoice | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Invoice | null>(null);

  const summary = useAsync(() => invoicesApi.getSummary(), []);
  const invoices = useAsync(
    () => invoicesApi.list({ search: search || undefined, status: status || undefined, page, pageSize: PAGE_SIZE }),
    [search, status, page],
  );

  async function handleCreateOrUpdate(input: InvoiceInput) {
    if (editing) {
      await invoicesApi.update(editing.id, input);
    } else {
      await invoicesApi.create(input);
    }
    setEditing(null);
    invoices.reload();
    summary.reload();
  }

  async function handleStatusChange(invoice: Invoice, newStatus: string) {
    await invoicesApi.updateStatus(invoice.id, newStatus);
    invoices.reload();
    summary.reload();
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    await invoicesApi.remove(pendingDelete.id);
    setPendingDelete(null);
    invoices.reload();
    summary.reload();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">{t("payments.title")}</h1>
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          {t("common.add")}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t("payments.totalRevenueMonth")}
          value={summary.data ? formatCurrency(summary.data.totalRevenue, i18n.language) : "—"}
          icon={<CreditCardIcon className="h-6 w-6" />}
          accentClassName="bg-blue-50 text-blue-600"
        />
        <StatCard
          label={t("payments.totalCollected")}
          value={summary.data ? formatCurrency(summary.data.totalCollected, i18n.language) : "—"}
          icon={<CreditCardIcon className="h-6 w-6" />}
          accentClassName="bg-green-50 text-green-600"
        />
        <StatCard
          label={t("payments.totalUncollected")}
          value={summary.data ? formatCurrency(summary.data.totalUncollected, i18n.language) : "—"}
          icon={<CreditCardIcon className="h-6 w-6" />}
          accentClassName="bg-red-50 text-red-600"
        />
        <StatCard
          label={t("payments.averageVisitPrice")}
          value={summary.data ? formatCurrency(summary.data.averageVisitPrice, i18n.language) : "—"}
          icon={<CreditCardIcon className="h-6 w-6" />}
          accentClassName="bg-amber-50 text-amber-600"
        />
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            placeholder={t("payments.searchPlaceholder")}
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
          <Select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <option value="">{t("common.all")}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(`payments.status.${s}`)}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Card>
        {invoices.data?.items.length === 0 ? (
          <p className="text-sm text-slate-500">{t("common.noResults")}</p>
        ) : (
          <>
            <TableContainer>
              <thead>
                <tr>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("payments.invoiceNo")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.patientName")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("payments.date")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("payments.service")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("payments.amount")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("payments.paymentMethod")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.status")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.data?.items.map((inv) => (
                  <tr key={inv.id}>
                    <td className="whitespace-nowrap px-3 py-2 font-medium text-slate-900">{inv.invoice_no}</td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <Link to={`/patients/${inv.patient_id}`} className="text-blue-600 hover:underline">
                        {inv.patient_full_name}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                      {formatDateShort(inv.invoice_date, i18n.language)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">{inv.service}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                      {formatCurrency(Number(inv.amount), i18n.language)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                      {t(`payments.methodOptions.${inv.payment_method}`)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <StatusBadge status={inv.status} kind="invoice" />
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/invoices/${inv.id}/print`}
                          className="text-sm font-medium text-blue-600 hover:underline"
                        >
                          {t("common.view")}
                        </Link>
                        <select
                          value={inv.status}
                          onChange={(e) => handleStatusChange(inv, e.target.value)}
                          className="min-h-8 rounded-md border-0 px-2 py-1 text-xs ring-1 ring-inset ring-slate-300"
                          aria-label={t("payments.updateStatus")}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {t(`payments.status.${s}`)}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="text-sm font-medium text-red-600 hover:underline"
                          onClick={() => setPendingDelete(inv)}
                        >
                          {t("common.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableContainer>
            {invoices.data && (
              <Pagination page={page} pageSize={PAGE_SIZE} total={invoices.data.total} onPageChange={setPage} />
            )}
          </>
        )}
      </Card>

      <InvoiceFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={handleCreateOrUpdate}
        initial={editing}
        defaultPatientId={locationState?.patientId}
      />

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title={t("payments.confirmDeleteTitle")}
      >
        <p className="text-sm text-slate-600">{t("payments.confirmDeleteBody")}</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setPendingDelete(null)}>
            {t("common.cancel")}
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            {t("common.delete")}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
