import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

export function required(key: string, pattern: RegExp, ...aliases: string[]) {
  const value = [key, ...aliases]
    .map((name) => process.env[name]?.trim())
    .find(Boolean);
  if (!value || !pattern.test(value)) {
    throw new Error(`Configure ${key} antes da publicação.`);
  }

  return value;
}

export function publicOrigin(domain: string | undefined) {
  if (!domain?.trim()) {
    return undefined;
  }

  const host = domain.trim();
  const url = URL.parse(host.includes("://") ? host : `https://${host}`);
  if (url?.protocol !== "https:" || `${url.origin}/` !== url.href) {
    throw new Error("WEB_DOMAIN precisa ser o domínio HTTPS público do frontend.");
  }

  return url.origin;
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
