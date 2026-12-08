import { basename, dirname, join } from "node:path";

import type { V4ModuleDefinition, V4WorkerOptions } from "miniflare";
import { configFor } from "./config";
import { monitoring } from "./monitoring";

async function modules(path: string, wasm: boolean) {
  const entries: V4ModuleDefinition[] = [{ path, type: "ESModule" }];

  if (wasm) {
    const folder = dirname(path);

    for await (const file of new Bun.Glob("**/*.wasm").scan(folder)) {
      entries.push({ path: join(folder, file), type: "CompiledWasm" });
    }
  }

  return entries;
}

function rooms(bindings: { name: string; class_name: string }[]) {
  return Object.fromEntries(
    bindings.map(({ name, class_name }) => [
      name,
      { className: class_name, useSQLite: true },
    ]),
  );
}

export async function worker(name: "backend" | "frontend") {
  const { folder, value } = await configFor(name);
  const file = join(folder, value.main);

  if (!(await Bun.file(file).exists())) {
    throw new Error(`Compile ${basename(folder)} com make build antes de iniciar.`);
  }

  const options: V4WorkerOptions = {
    name: value.name,
    compatibilityDate: value.compatibility_date,
    compatibilityFlags: value.compatibility_flags || [],
    modulesRoot: dirname(file),
    bindings: { ATLAS_MONITORING: monitoring().flag },
    modules: await modules(file, name === "backend"),
    durableObjects: rooms(value.durable_objects?.bindings ?? []),
  };

  return { folder, value, options };
}
