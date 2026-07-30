import { Hono } from "hono";
import type { AppEnv } from "./types/hono";
import { appointmentsRoutes } from "./modules/appointments/routes";
import { authRoutes } from "./modules/auth/routes";
import { dashboardRoutes } from "./modules/dashboard/routes";
import { invoicesRoutes } from "./modules/invoices/routes";
import { patientsRoutes } from "./modules/patients/routes";
import { prescriptionsRoutes } from "./modules/prescriptions/routes";
import { reportsRoutes } from "./modules/reports/routes";
import { settingsRoutes } from "./modules/settings/routes";

/** Mounts every module's routes under /api/v1. Each module's own routes.ts applies
 * `requireAuth` internally where the module needs it — auth/health stay public. */
export const router = new Hono<AppEnv>();

router.route("/auth", authRoutes);
router.route("/settings", settingsRoutes);
router.route("/patients", patientsRoutes);
router.route("/appointments", appointmentsRoutes);
router.route("/prescriptions", prescriptionsRoutes);
router.route("/invoices", invoicesRoutes);
router.route("/dashboard", dashboardRoutes);
router.route("/reports", reportsRoutes);
