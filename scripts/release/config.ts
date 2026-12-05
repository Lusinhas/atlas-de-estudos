import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

export function required(key: string, pattern: RegExp, previousKey = key) {
  const value = (process.env[key] ?? process.env[previousKey])?.trim();
  if (!value || !pattern.test(value)) {
    throw new Error(`Configure ${key} antes da publicação.`);
  }

  return value;
}

export async function configuration(
  folder: string,
  update: (config: Record<string, unknown>) => void,
) {
  const base = JSON.parse(await readFile(join(folder, "wrangler.jsonc"), "utf8"));
  update(base);
  const file = join(folder, `wrangler.generated.${process.pid}.jsonc`);
  await writeFile(file, JSON.stringify(base, null, 2), { mode: 0o600 });

  return file;
}
