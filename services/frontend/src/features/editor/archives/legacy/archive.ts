import { packArchive } from "@atlas/authoring";
import { inflate, verify } from "./entries";

export interface LegacyEntry {
  name: string;
  size: number;
  method: number;
  checksum: number;
  compressed: Blob;
}

const maximum = 32 * 1024 * 1024;
const maximumEntries = 2048;
const block = 512;

export async function legacyArchive(
  zip: File,
  entries: LegacyEntry[],
  signal: AbortSignal,
) {
  const files = entries.filter(({ name }) => !name.endsWith("/"));
  const size = files.reduce(
    (total, entry) => total + block * (1 + Math.ceil(entry.size / block)),
    2 * block,
  );

  if (files.length > maximumEntries || size > maximum || zip.size > maximum) {
    throw new RangeError("O pacote ZIP excede os limites do acervo.");
  }

  const output = [];

  for (const entry of files) {
    signal.throwIfAborted();

    if (entry.size > Math.max(65_536, entry.compressed.size * 200)) {
      throw new RangeError("Um arquivo do ZIP excede o limite de descompressão.");
    }

    const content = await inflate(entry, signal);
    verify(entry, content);
    if (entry.name === "manifest.json") {
      checkManifest(content);
    }

    output.push({ name: entry.name, content });
  }

  const archive = await packArchive(output, signal);

  return new File([archive], zip.name.replace(/\.zip$/iu, ".tar.gz"), {
    type: archive.type,
    lastModified: zip.lastModified,
  });
}

function checkManifest(content: Uint8Array) {
  let value: unknown;
  try {
    value = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(content));
  } catch {
    throw new TypeError("O manifesto do pacote ZIP é inválido.");
  }

  if (
    !value ||
    typeof value !== "object" ||
    !("format" in value) ||
    value.format !== "atlas-package" ||
    !("version" in value) ||
    value.version !== 1
  ) {
    throw new TypeError("O manifesto do pacote ZIP é inválido.");
  }

  if ("lessonEdits" in value) {
    throw new TypeError("Este ZIP contém revisões de aulas de um formato anterior.");
  }
}
