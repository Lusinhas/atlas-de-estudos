import { parseArgs } from "node:util";
import { configure } from "../../cloudflare";
import { loadRootEnv } from "./source";

export { bucketName } from "../../cloudflare/settings";

const flags = {
  local: { type: "boolean" },
  remote: { type: "boolean" },
  "persist-to": { type: "string" },
  "file-only": { type: "boolean" },
  "dry-run": { type: "boolean" },
  "skip-d1": { type: "boolean" },
  "skip-r2": { type: "boolean" },
  replace: { type: "boolean" },
  editions: { type: "boolean" },
  database: { type: "string", default: "DB" },
  config: { type: "string" },
  out: { type: "string", default: "dist" },
  sample: { type: "string", default: "50" },
  limit: { type: "string" },
  concurrency: { type: "string" },
} as const;

export function options(args: string[]) {
  const { values } = parseArgs({
    args,
    options: flags,
  });

  if (values.remote && values.local) {
    throw new Error("Selecione somente um destino D1/R2.");
  }

  if (values["persist-to"] && !values.local) {
    throw new Error("O diretório de persistência exige o destino local.");
  }

  const sample = count(values.sample);
  const limit = values.limit === undefined ? undefined : count(values.limit);
  const concurrency = workers(values.concurrency ?? (values.local ? "6" : "16"));

  return {
    ...values,
    config: workerConfig(values.config),
    dry: Boolean(values["dry-run"] || values["file-only"]),
    sample,
    limit,
    concurrency,
  };
}

function workers(value: string) {
  const number = Number(value);

  if (!/^\d+$/.test(value) || number < 1 || number > 64) {
    throw new Error("A concorrência do R2 deve ser um inteiro de 1 a 64.");
  }

  return number;
}

function count(value: string) {
  const number = Number(value);

  if (!/^\d+$/.test(value) || !Number.isSafeInteger(number)) {
    throw new Error("O tamanho da amostra deve ser um inteiro não negativo.");
  }

  return number;
}

export type Options = ReturnType<typeof options>;

function workerConfig(path: string | undefined) {
  if (path === undefined) {
    return configure("api");
  }

  loadRootEnv();

  return path;
}
