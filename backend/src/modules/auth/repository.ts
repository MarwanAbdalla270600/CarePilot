import { sql } from "../../db/client";
import type { RefreshTokenRow, UserRow } from "../../types";

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const rows = await sql<UserRow[]>`SELECT * FROM users WHERE email = ${email}`;
  return rows[0] ?? null;
}

export async function findUserById(id: number): Promise<UserRow | null> {
  const rows = await sql<UserRow[]>`SELECT * FROM users WHERE id = ${id}`;
  return rows[0] ?? null;
}

export async function insertRefreshToken(userId: number, tokenHash: string, expiresAt: Date): Promise<void> {
  await sql`
    INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
    VALUES (${userId}, ${tokenHash}, ${expiresAt})
  `;
}

export async function findActiveRefreshToken(tokenHash: string): Promise<RefreshTokenRow | null> {
  const rows = await sql<RefreshTokenRow[]>`
    SELECT * FROM refresh_tokens
    WHERE token_hash = ${tokenHash} AND revoked_at IS NULL AND expires_at > now()
  `;
  return rows[0] ?? null;
}

export async function revokeRefreshToken(id: number): Promise<void> {
  await sql`UPDATE refresh_tokens SET revoked_at = now() WHERE id = ${id}`;
}

export async function revokeRefreshTokenByHash(tokenHash: string): Promise<void> {
  await sql`UPDATE refresh_tokens SET revoked_at = now() WHERE token_hash = ${tokenHash} AND revoked_at IS NULL`;
}
