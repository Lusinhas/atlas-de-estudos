import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import type { Page } from "../model";

export const format = 1;

export async function fingerprint(path: string) {
  const digest = createHash("sha256");

  for await (const chunk of createReadStream(path)) {
    digest.update(chunk);
  }

  return digest.digest("hex");
}

const pending = new Map<string, Promise<Page[]>>();

export function pages(
  directory: string,
  path: string,
  hash: string,
  version: string,
  ocr?: string,
  key = false,
) {
  const file = join(
    directory,
    ".cache",
    `p${format}-${version.slice(0, 12)}-${hash}-${ocr ?? "text"}${ocr && key ? "-key" : ""}.json`,
  );
  const active = pending.get(file);

  if (active) {
    return active;
  }

  const task = cached(file, path, ocr, key).finally(() => pending.delete(file));
  pending.set(file, task);

  return task;
}

async function cached(
  file: string,
  path: string,
  ocr: string | undefined,
  key: boolean,
) {
  try {
    const value = JSON.parse(await readFile(file, "utf8"));

    if (
      Array.isArray(value) &&
      value.length > 0 &&
      value.every(
        (p) =>
          p &&
          Number.isInteger(p.number) &&
          Array.isArray(p.lines) &&
          Array.isArray(p.graphics),
      )
    ) {
      return value as Page[];
    }
  } catch (cause) {
    if (!(cause instanceof SyntaxError) && !absent(cause)) {
      throw cause;
    }
  }

  const { pdfPages } = await import("../pdf");
  const data = await pdfPages(path, ocr, key);
  await atomic(file, JSON.stringify(data));

  return data;
}

export async function atomic(path: string, data: string) {
  const tmp = `${path}.${crypto.randomUUID()}.tmp`;
  await mkdir(dirname(path), { recursive: true });

  try {
    await writeFile(tmp, data, { flag: "wx" });
    await rename(tmp, path);
  } finally {
    await rm(tmp, { force: true });
  }
}

export function absent(cause: unknown) {
  return cause instanceof Error && "code" in cause && cause.code === "ENOENT";
}
