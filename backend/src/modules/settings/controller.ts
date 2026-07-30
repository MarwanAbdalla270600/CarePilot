import type { Context } from "hono";
import { ok } from "../../lib/response";
import type { AppEnv } from "../../types/hono";
import * as settingsService from "./service";
import { resetAllDataSchema, updateSettingsSchema } from "./schema";

export async function getSettings(c: Context<AppEnv>) {
  const settings = await settingsService.getSettings();
  return c.json(ok(settings));
}

export async function updateSettings(c: Context<AppEnv>) {
  const body = updateSettingsSchema.parse(await c.req.json());
  const settings = await settingsService.updateSettings(body);
  return c.json(ok(settings));
}

export async function resetAllData(c: Context<AppEnv>) {
  resetAllDataSchema.parse(await c.req.json());
  await settingsService.resetAllClinicData();
  return c.json(ok(null));
}
