import type { ZodType } from "zod";
import type { FileEntry } from "../contracts";
import { decode } from "../files";
import { verifiedChunks } from "./integrity";

export function readRows<T>(path: string, entry: FileEntry, schema: ZodType<T>): T[] {
  const rows: T[] = [];
  let line = 0;
  let error: Error | undefined;
  const countError = () => new Error(`Contagem divergente em ${path}`);

  for (const bytes of lines(verifiedChunks(path, entry))) {
    line++;

    if (error) {
      continue;
    }

    try {
      const text = decode(bytes);

      if (!text.trim()) {
        continue;
      }

      if (rows.length === entry.records) {
        error = countError();
        continue;
      }

      rows.push(schema.parse(JSON.parse(text)));
    } catch (cause) {
      error = new Error(`Registro inválido em ${path}:${line}`, { cause });
    }
  }

  if (error) {
    throw error;
  }

  if (entry.records !== rows.length) {
    throw countError();
  }

  return rows;
}

function* lines(chunks: Iterable<Buffer>): Generator<Buffer> {
  let parts: Buffer[] = [];

  for (const chunk of chunks) {
    let offset = 0;

    for (let end = chunk.indexOf(10); end >= 0; end = chunk.indexOf(10, offset)) {
      const fragment = chunk.subarray(offset, end);

      if (parts.length) {
        parts.push(fragment);
        yield Buffer.concat(parts);
        parts = [];
      } else {
        yield fragment;
      }

      offset = end + 1;
    }

    if (offset < chunk.length) {
      parts.push(chunk.subarray(offset));
    }
  }

  if (parts.length) {
    yield Buffer.concat(parts);
  }
}
