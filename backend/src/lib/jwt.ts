import { Jwt } from "hono/utils/jwt";
import { env } from "../config/env";

export interface AccessTokenPayload {
  sub: string;
  role: string;
  exp: number;
}

export function signAccessToken(userId: number, role: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + env.ACCESS_TOKEN_TTL_MINUTES * 60;
  return Jwt.sign({ sub: String(userId), role, exp }, env.JWT_SECRET);
}

export async function verifyAccessToken(token: string): Promise<AccessTokenPayload> {
  const payload = await Jwt.verify(token, env.JWT_SECRET, "HS256");
  return payload as unknown as AccessTokenPayload;
}
