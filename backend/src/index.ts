import { app } from "./app";
import { env } from "./config/env";

console.log(`CarePilot backend listening on port ${env.PORT}`);

export default {
  port: env.PORT,
  fetch: app.fetch,
};
