/**
 * Opaque refresh tokens: a random raw value is sent to the client as a cookie;
 * only its sha256 hash is ever persisted, so a DB leak can't be replayed as a token.
 */
export function generateRawRefreshToken(): string {
  return crypto.randomUUID() + crypto.randomUUID();
}

export async function hashRefreshToken(raw: string): Promise<string> {
  const hasher = new Bun.CryptoHasher("sha256");
  hasher.update(raw);
  return hasher.digest("hex");
}
