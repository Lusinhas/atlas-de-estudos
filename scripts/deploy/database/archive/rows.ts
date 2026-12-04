import { randomUUID } from "node:crypto";
import {
  closeSync,
  mkdirSync,
  openSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname } from "node:path";
import type { Row } from "../../content";

const chunkCharacters = 256 * 1024;

export function writeRows(path: string, rows: readonly Row[]) {
  mkdirSync(dirname(path), { recursive: true });
  const temporary = path + "." + randomUUID() + ".tmp";
  const file = openSync(temporary, "wx");

  try {
    try {
      serialize(file, rows);
    } finally {
      closeSync(file);
    }

    renameSync(temporary, path);
  } finally {
    rmSync(temporary, { force: true });
  }
}

function serialize(file: number, rows: readonly Row[]) {
  let pending = "";

  for (const row of rows) {
    pending += JSON.stringify(row, (_key, value) => value ?? null) + "\n";

    if (pending.length >= chunkCharacters) {
      writeFileSync(file, pending);
      pending = "";
    }
  }

  if (pending) {
    writeFileSync(file, pending);
  }
}
