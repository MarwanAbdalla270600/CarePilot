import { useTranslation } from "react-i18next";
import { appointmentStatusBadgeClasses, invoiceStatusBadgeClasses } from "../../theme/colors";
import { Badge } from "./Badge";

interface StatusBadgeProps {
  status: string;
  kind: "appointment" | "invoice";
}

export function StatusBadge({ status, kind }: StatusBadgeProps) {
  const { t } = useTranslation();
  const classes = kind === "appointment" ? appointmentStatusBadgeClasses : invoiceStatusBadgeClasses;
  const namespace = kind === "appointment" ? "appointments" : "payments";

  return <Badge className={classes[status]}>{t(`${namespace}.status.${status}`)}</Badge>;
}
