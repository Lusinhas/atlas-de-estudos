import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import type { z } from "zod";

export async function read<T>(path: string, schema: z.ZodType<T>) {
  return schema.parse(await Bun.file(path).json());
}

export async function* records<T>(path: string, schema: z.ZodType<T>) {
  const stream = createReadStream(path, { encoding: "utf8" });
  const lines = createInterface({ input: stream, crlfDelay: Infinity });

  try {
    for await (const line of lines) {
      if (line.trim()) {
        yield schema.parse(JSON.parse(line));
      }
    }
  } finally {
    lines.close();
    stream.destroy();
  }
}
