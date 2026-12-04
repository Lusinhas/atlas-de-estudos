import { randomUUID } from "node:crypto";
import {
  closeSync,
  mkdirSync,
  openSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { RemoteFiles } from "../database/archive/remote";
import type { Options } from "../runtime";

export function prepare(options: Options, sql: Iterable<string>) {
  const file = resolve(options.out, "editions.sql");
  const temporary = `${file}.${randomUUID()}.tmp`;
  const root = options.dry ? undefined : resolve(options.out, "editions");
  mkdirSync(options.out, { recursive: true });
  const fd = openSync(temporary, "wx");
  const limit = (options.local ? 4 : 16) * 1024 * 1024;
  const batches = new RemoteFiles(root, limit, (chunk) => writeFileSync(fd, chunk));

  try {
    try {
      batches.add(sql);
      batches.flush();
    } finally {
      closeSync(fd);
    }

    renameSync(temporary, file);
  } finally {
    rmSync(temporary, { force: true });
  }

  return { file, batches };
}
