import { parseArgs } from "node:util";

export function options(args: string[]) {
  const { values } = parseArgs({
    args,
    options: {
      local: { type: "boolean" },
      remote: { type: "boolean" },
      username: { type: "string" },
      database: { type: "string", default: "DB" },
      "password-stdin": { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });

  if (values.local && values.remote) {
    throw new Error("Escolha um destino D1.");
  }

  return values;
}
