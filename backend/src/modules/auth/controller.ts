import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import type { Context } from "hono";
import { env } from "../../config/env";
import { notFound } from "../../lib/http-error";
import { ok } from "../../lib/response";
import type { AppEnv } from "../../types/hono";
import * as authRepo from "./repository";
import * as authService from "./service";
import { loginSchema } from "./schema";

const REFRESH_COOKIE_NAME = "carepilot_refresh_token";
const REFRESH_COOKIE_PATH = "/api/v1/auth";

function setRefreshCookie(c: Context<AppEnv>, token: string, expiresAt: Date) {
  setCookie(c, REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: "Lax",
    path: REFRESH_COOKIE_PATH,
    expires: expiresAt,
  });
}

export async function login(c: Context<AppEnv>) {
  const body = loginSchema.parse(await c.req.json());
  const result = await authService.login(body.email, body.password);

  setRefreshCookie(c, result.refreshToken, result.refreshTokenExpiresAt);

  return c.json(ok({ accessToken: result.accessToken, user: result.user }));
}

export async function refresh(c: Context<AppEnv>) {
  const rawToken = getCookie(c, REFRESH_COOKIE_NAME);
  const result = await authService.refresh(rawToken);

  setRefreshCookie(c, result.refreshToken, result.refreshTokenExpiresAt);

  return c.json(ok({ accessToken: result.accessToken }));
}

export async function logout(c: Context<AppEnv>) {
  const rawToken = getCookie(c, REFRESH_COOKIE_NAME);
  await authService.logout(rawToken);

  deleteCookie(c, REFRESH_COOKIE_NAME, { path: REFRESH_COOKIE_PATH });

  return c.json(ok(null));
}

/** Returns the current user's display info — used by the frontend after a silent refresh
 * on hard reload, since /auth/refresh itself only returns a new access token. */
export async function me(c: Context<AppEnv>) {
  const user = await authRepo.findUserById(c.get("userId"));
  if (!user) throw notFound("User not found");

  return c.json(ok({ id: user.id, email: user.email, fullName: user.full_name, role: user.role }));
}
