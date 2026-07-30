import type { Context } from "hono";
import { badRequest } from "../../lib/http-error";
import { paginate, parsePagination } from "../../lib/pagination";
import { ok } from "../../lib/response";
import type { AppEnv } from "../../types/hono";
import * as appointmentsService from "./service";
import { appointmentInputSchema, listAppointmentsQuerySchema, updateAppointmentSchema } from "./schema";

function parseId(c: Context<AppEnv>): number {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) throw badRequest("Invalid appointment id");
  return id;
}

export async function list(c: Context<AppEnv>) {
  const query = listAppointmentsQuerySchema.parse(c.req.query());
  const pagination = parsePagination(c.req.query());
  const { items, total } = await appointmentsService.list(query, pagination);
  return c.json(ok(paginate(items, total, pagination)));
}

export async function getById(c: Context<AppEnv>) {
  const appointment = await appointmentsService.getById(parseId(c));
  return c.json(ok(appointment));
}

export async function create(c: Context<AppEnv>) {
  const body = appointmentInputSchema.parse(await c.req.json());
  const appointment = await appointmentsService.create(body);
  return c.json(ok(appointment), 201);
}

export async function update(c: Context<AppEnv>) {
  const body = updateAppointmentSchema.parse(await c.req.json());
  const appointment = await appointmentsService.update(parseId(c), body);
  return c.json(ok(appointment));
}

export async function remove(c: Context<AppEnv>) {
  await appointmentsService.remove(parseId(c));
  return c.json(ok(null));
}
