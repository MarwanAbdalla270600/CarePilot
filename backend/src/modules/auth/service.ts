import { env } from "../../config/env";
import { unauthorized } from "../../lib/http-error";
import { signAccessToken } from "../../lib/jwt";
import { verifyPassword } from "../../lib/password";
import { generateRawRefreshToken, hashRefreshToken } from "../../lib/refresh-token";
import * as repo from "./repository";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
}

export interface LoginResult extends AuthTokens {
  user: { id: number; email: string; fullName: string; role: string };
}

async function issueRefreshToken(userId: number): Promise<{ raw: string; expiresAt: Date }> {
  const raw = generateRawRefreshToken();
  const hash = await hashRefreshToken(raw);
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
  await repo.insertRefreshToken(userId, hash, expiresAt);
  return { raw, expiresAt };
}

export async function login(email: string, password: string): Promise<LoginResult> {
  const user = await repo.findUserByEmail(email);
  if (!user) throw unauthorized("Invalid email or password");

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) throw unauthorized("Invalid email or password");

  const accessToken = await signAccessToken(user.id, user.role);
  const { raw, expiresAt } = await issueRefreshToken(user.id);

  return {
    accessToken,
    refreshToken: raw,
    refreshTokenExpiresAt: expiresAt,
    user: { id: user.id, email: user.email, fullName: user.full_name, role: user.role },
  };
}

/** Validates the presented refresh token, rotates it (old row revoked, new one issued). */
export async function refresh(rawToken: string | undefined): Promise<AuthTokens> {
  if (!rawToken) throw unauthorized("Missing refresh token");

  const hash = await hashRefreshToken(rawToken);
  const existing = await repo.findActiveRefreshToken(hash);
  if (!existing) throw unauthorized("Invalid or expired refresh token");

  await repo.revokeRefreshToken(existing.id);

  const user = await repo.findUserById(existing.user_id);
  if (!user) throw unauthorized("User no longer exists");

  const accessToken = await signAccessToken(user.id, user.role);
  const { raw, expiresAt } = await issueRefreshToken(user.id);

  return { accessToken, refreshToken: raw, refreshTokenExpiresAt: expiresAt };
}

export async function logout(rawToken: string | undefined): Promise<void> {
  if (!rawToken) return;
  const hash = await hashRefreshToken(rawToken);
  await repo.revokeRefreshTokenByHash(hash);
}
