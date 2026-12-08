import type { UnzipFileInfo } from "fflate";

const maximum = 32 * 1024 * 1024;
const encoder = new TextEncoder();

export async function unpack(bytes: Uint8Array) {
  const { unzipSync } = await import("fflate");
  const members = unzipSync(bytes, { filter: limit() });
  const files = new Map<string, Uint8Array>();

  for (const [path, body] of Object.entries(members)) {
    const name = path.replace(/^\.\//, "");

    if (
      !name ||
      name.startsWith("/") ||
      name.includes("\\") ||
      name.split("/").some((p) => !p || p === "." || p === "..") ||
      files.has(name) ||
      encoder.encode(name).length > 99
    ) {
      throw new Error("Nome de arquivo inválido no pacote.");
    }

    files.set(name, body);
  }

  return files;
}

export async function convert(files: Map<string, Uint8Array>) {
  const manifest = files.get("manifest.json");

  if (!manifest) {
    throw new Error("O pacote ZIP deve incluir manifest.json.");
  }

  const descriptor = JSON.parse(new TextDecoder().decode(manifest));

  if (descriptor.format !== "atlas-package" || descriptor.version !== 1) {
    throw new Error("Formato de pacote incompatível.");
  }

  if (
    "lessonEdits" in (descriptor.files ?? {}) ||
    Array.from(files.keys()).some((name) => /lesson[-_]?edits/i.test(name))
  ) {
    throw new Error("O pacote inclui lessonEdits, uma seção editorial incompatível.");
  }

  const { gzipSync } = await import("fflate");

  return gzipSync(tar(files));
}

function limit() {
  let total = 1024;
  let count = 0;

  return (entry: UnzipFileInfo) => {
    total += 512 + 512 * Math.ceil(entry.originalSize / 512);

    if (++count > 1002 || total > maximum) {
      throw new Error("O pacote excede o limite de importação.");
    }

    return !entry.name.endsWith("/");
  };
}

function tar(files: Map<string, Uint8Array>) {
  const size = [...files.values()].reduce(
    (sum, file) => sum + 512 + Math.ceil(file.length / 512) * 512,
    1024,
  );
  const bytes = new Uint8Array(size);
  let start = 0;

  for (const [path, body] of files) {
    const block = bytes.subarray(start, start + 512);
    function put(offset: number, value: string) {
      block.set(encoder.encode(value), offset);
    }

    put(0, path);
    put(100, "0000644\0");
    put(108, "0000000\0");
    put(116, "0000000\0");
    put(124, `${body.length.toString(8).padStart(11, "0")}\0`);
    put(136, "00000000000\0");
    put(148, "        0");
    put(257, "ustar\u000000");

    const checksum = block.reduce((sum, byte) => sum + byte, 0);
    put(148, `${checksum.toString(8).padStart(6, "0")}\0 `);
    bytes.set(body, start + 512);
    start += 512 * (1 + Math.ceil(body.length / 512));
  }

  return bytes;
}
