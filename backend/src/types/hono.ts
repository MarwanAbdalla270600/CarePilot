export interface AppVariables {
  userId: number;
  role: string;
}

/** Shared Hono generic env — pass as `Hono<AppEnv>` / `MiddlewareHandler<AppEnv>` everywhere. */
export type AppEnv = { Variables: AppVariables };
