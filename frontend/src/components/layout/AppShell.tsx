import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../features/auth/AuthContext";
import { Button } from "../ui/Button";
import { Drawer } from "../ui/Drawer";
import { CloseIcon, MenuIcon } from "../ui/icons";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SidebarNav } from "./SidebarNav";

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 start-0 hidden w-64 flex-col border-e border-slate-200 bg-white md:flex">
        <div className="flex h-16 items-center px-5 text-lg font-semibold text-slate-900">
          {t("common.appName")}
        </div>
        <SidebarNav />
      </aside>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} side="start">
        <div className="flex h-16 items-center justify-between px-4">
          <span className="text-lg font-semibold text-slate-900">{t("common.appName")}</span>
          <button
            type="button"
            aria-label={t("nav.closeMenu")}
            onClick={() => setDrawerOpen(false)}
            className="rounded-md p-2 text-slate-500 hover:bg-slate-100"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
        <SidebarNav onNavigate={() => setDrawerOpen(false)} />
      </Drawer>

      <div className="md:ps-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <button
            type="button"
            aria-label={t("nav.openMenu")}
            onClick={() => setDrawerOpen(true)}
            className="rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          >
            <MenuIcon className="h-6 w-6" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            {user && <span className="hidden text-sm text-slate-600 sm:inline">{user.fullName}</span>}
            <Button variant="secondary" onClick={() => void logout()}>
              {t("nav.logout")}
            </Button>
          </div>
        </header>
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
