import { Hono } from "hono";
import { cors } from "hono/cors";
import { env } from "./config/env";
import { ok } from "./lib/response";
import { errorHandler } from "./middleware/error.middleware";
import { router } from "./router";
import type { AppEnv } from "./types/hono";

export const app = new Hono<AppEnv>();

app.use(
  "*",
  cors({
    origin: env.FRONTEND_ORIGIN,
    credentials: true,
  }),
);

app.onError(errorHandler);

app.get("/api/v1/health", (c) => c.json(ok({ status: "ok" })));

app.route("/api/v1", router);
