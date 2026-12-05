import type { Environment } from "../../src/runtime";
import { Client, confirm } from "./client";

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

export function boundedBindings<T extends D1Database | D1DatabaseSession>(db: T): T {
  return new Proxy(db, {
    get(target, key) {
      if (key === "prepare") {
        return (sql: string) => statement(target.prepare(sql));
      }

      if (key === "withSession" && "withSession" in target) {
        return (bookmark: string) => boundedBindings(target.withSession(bookmark));
      }

      const value = Reflect.get(target, key, target);

      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}

function statement(prepared: D1PreparedStatement) {
  const encoder = new TextEncoder();

  return new Proxy(prepared, {
    get(target, key) {
      if (key === "bind") {
        return (...values: unknown[]) => {
          for (const value of values) {
            if (typeof value === "string") {
              confirm(
                encoder.encode(value).length <= 2_000_000,
                "Parâmetro dentro do limite de bytes do D1",
              );
            }
          }

          return target.bind(...values);
        };
      }

      const value = Reflect.get(target, key, target);

      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}
