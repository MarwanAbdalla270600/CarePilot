import { useTranslation } from "react-i18next";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";

export function ProtectedRoute() {
  const { status } = useAuth();
  const { t } = useTranslation();

  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center text-slate-500">{t("auth.checkingSession")}</div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
