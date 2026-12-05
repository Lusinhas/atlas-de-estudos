import { integer, isSection, record } from "../format";
import { initialManifest } from "./header";

const decoder = new TextDecoder("utf-8", { fatal: true });

export function volumeMetadata(prefix: Uint8Array, numbered: boolean) {
  const bytes = initialManifest(prefix, numbered);

  if (!bytes) {
    return;
  }

  let manifest: unknown;

  try {
    manifest = JSON.parse(decoder.decode(bytes));
  } catch {
    throw new TypeError("O manifesto inicial contém JSON inválido.");
  }

  if (!record(manifest) || !("volume" in manifest)) {
    return;
  }

  return readVolume(manifest);
}

function readVolume(manifest: Record<string, unknown>) {
  const { format, version, files, volume } = manifest;

  if (
    format !== "atlas-package" ||
    version !== 1 ||
    !record(files) ||
    !record(volume)
  ) {
    throw new TypeError("Formato de manifesto de volume inválido.");
  }

  const { section, number, revision } = volume;

  if (
    !isSection(section) ||
    !integer(number, 1) ||
    typeof revision !== "string" ||
    !revision.trim() ||
    Object.keys(files).length !== 1 ||
    files[section] !== `content/${section}.json`
  ) {
    throw new TypeError("Confira a seção, o número e a revisão no manifesto da parte.");
  }

  return { section, number, revision };
}
