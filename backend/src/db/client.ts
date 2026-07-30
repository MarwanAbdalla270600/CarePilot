import { SQL } from "bun";
import { env } from "../config/env";

/**
 * Single shared Bun.sql connection pool for the whole process.
 * All repositories import this — never construct a second client.
 */
export const sql = new SQL({
  url: env.DATABASE_URL,
  max: 10,
});
