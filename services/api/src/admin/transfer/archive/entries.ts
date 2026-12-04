import { isStorageKey } from "@atlas/storage";
import { bytes, Failure, invalid } from "../../../runtime";

export type Entries = Map<string, Uint8Array<ArrayBuffer>>;

export const budget = 32 * 1024 * 1024;

export const utf8 = new TextEncoder();

export const decode = new TextDecoder("utf-8", { fatal: true });

export function entry(files: Entries, path: string, data: Uint8Array<ArrayBuffer>) {
  const name = archivePath(path.replace(/^\.\//, ""));

  if (files.has(name) || files.size >= 3000) {
    invalid("Arquivo repetido ou pacote muito extenso.");
  }

  files.set(name, data);
}

export function archivePath(path: unknown) {
  if (typeof path !== "string" || !isStorageKey(path)) {
    invalid("Caminho de arquivo inválido.");
  }

  return path;
}

export async function inflate(input: Uint8Array<ArrayBuffer>, type: CompressionFormat) {
  const raw = new Blob([input]).stream().pipeThrough(new DecompressionStream(type));

  return bytes(raw, budget);
}

export function size(total: number) {
  if (total > budget) {
    throw new Failure(413, "PACKAGE_LIMIT", "O pacote excede o limite do Worker.");
  }
}
