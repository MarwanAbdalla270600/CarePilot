import { useTranslation } from "react-i18next";
import { NavLink } from "react-router-dom";
import { cn } from "../ui/cn";
import {
  CalendarIcon,
  ChartBarIcon,
  CogIcon,
  CreditCardIcon,
  DashboardIcon,
  PillIcon,
  UsersIcon,
} from "../ui/icons";

const navItems = [
  { to: "/", key: "dashboard", Icon: DashboardIcon },
  { to: "/appointments", key: "appointments", Icon: CalendarIcon },
  { to: "/patients", key: "patients", Icon: UsersIcon },
  { to: "/prescriptions", key: "prescriptions", Icon: PillIcon },
  { to: "/payments", key: "payments", Icon: CreditCardIcon },
  { to: "/reports", key: "reports", Icon: ChartBarIcon },
  { to: "/settings", key: "settings", Icon: CogIcon },
] as const;

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();

  return (
    <nav className="flex flex-1 flex-col gap-1 p-3">
      {navItems.map(({ to, key, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "flex min-h-10 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
              isActive ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100",
            )
          }
        >
          <Icon className="h-5 w-5 shrink-0" />
          {t(`nav.${key}`)}
        </NavLink>
      ))}
    </nav>
  );
}
