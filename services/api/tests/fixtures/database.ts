import type { Environment } from "../../src/runtime";
import { Client } from "./client";

declare const __MIGRATIONS__: string[];

export function worker(scenario: (client: Client) => Promise<void>) {
  return {
    async test(_: unknown, env: Environment) {
      const statements = __MIGRATIONS__.map((sql) => sql.trim()).filter(Boolean);

      for (const sql of statements) {
        await env.DB.prepare(sql).run();
      }

      await scenario(new Client(env));
    },
  };
}
