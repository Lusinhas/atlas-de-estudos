import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export function write(path: string, body: string) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
}

export function writeReport(path: string, report: unknown) {
  write(path, JSON.stringify(report, null, 2) + "\n");
}

export function message(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}
