import { createHash } from "node:crypto";
import { mkdir, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { absent, atomic, fingerprint } from "./cache";

const validator = z
  .string()
  .regex(/^[\t\x20-\x7e\x80-\xff]*$/u)
  .nullish();
const cachedDownload = z.object({
  sha256: z.string().regex(/^[a-f0-9]{64}$/u),
  etag: validator,
  modified: validator,
});

export function online(path: string) {
  return /^https?:\/\//iu.test(path);
}

export async function source(path: string, directory: string) {
  if (!online(path)) {
    return { path, sha256: await fingerprint(path) };
  }

  const cache = join(directory, ".cache", "documents");
  const id = createHash("sha256").update(path).digest("hex");
  const metadata = join(cache, `${id}.json`);
  await mkdir(cache, { recursive: true });
  const saved = await stored(metadata);
  const known = saved && join(cache, `${saved.sha256}.pdf`);
  const headers = new Headers();

  if (saved && known && (await Bun.file(known).exists())) {
    if (saved.etag) {
      headers.set("If-None-Match", saved.etag);
    }

    if (saved.modified) {
      headers.set("If-Modified-Since", saved.modified);
    }
  }

  const response = await fetch(path, { headers, signal: AbortSignal.timeout(90000) });

  if (response.status === 304 && saved && known) {
    if ((await fingerprint(known)) === saved.sha256) {
      return { path: known, sha256: saved.sha256 };
    }

    const full = await fetch(path, { signal: AbortSignal.timeout(90000) });

    return download(full, cache, metadata);
  }

  return download(response, cache, metadata);
}

async function stored(metadata: string) {
  try {
    const result = cachedDownload.safeParse(await Bun.file(metadata).json());

    return result.data;
  } catch (cause) {
    if (!(absent(cause) || cause instanceof SyntaxError)) {
      throw cause;
    }
  }
}

async function download(response: Response, cache: string, metadata: string) {
  if (!response.ok) {
    throw new Error(`Falha ao obter o PDF. HTTP ${response.status}`);
  }

  const tmp = join(cache, `${crypto.randomUUID()}.tmp`);

  try {
    const etag = response.headers.get("etag");
    const modified = response.headers.get("last-modified");
    await Bun.write(tmp, response);

    if (!(await Bun.file(tmp).slice(0, 1024).text()).includes("%PDF-")) {
      throw new Error("A resposta do endereço informado não contém um PDF.");
    }

    const sha256 = await fingerprint(tmp);
    const path = join(cache, `${sha256}.pdf`);
    await rename(tmp, path);
    await atomic(metadata, JSON.stringify({ sha256, etag, modified }));

    return { path, sha256 };
  } finally {
    await rm(tmp, { force: true });
  }
}
