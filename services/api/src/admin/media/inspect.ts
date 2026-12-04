import { invalid } from "../../runtime";

export function inspect(bytes: Uint8Array) {
  const signature = Array.from(bytes.slice(0, 12));
  const has = (offset: number, tag: string) =>
    [...tag].every((char, index) => bytes[offset + index] === char.charCodeAt(0));

  if (
    signature.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10" &&
    bytes.length >= 24 &&
    has(12, "IHDR")
  ) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

    return {
      mime: "image/png",
      ext: "png",
      width: view.getUint32(16),
      height: view.getUint32(20),
    };
  }

  if (signature[0] === 255 && signature[1] === 216 && signature[2] === 255) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  if (has(0, "RIFF") && has(8, "WEBP")) {
    return { mime: "image/webp", ext: "webp" };
  }

  if (has(4, "ftyp") && (has(8, "avif") || has(8, "avis"))) {
    return { mime: "image/avif", ext: "avif" };
  }

  if (
    has(0, "fLaC") &&
    bytes.length >= 42 &&
    ((bytes[4] ?? 127) & 127) === 0 &&
    bytes[5] === 0 &&
    bytes[6] === 0 &&
    bytes[7] === 34
  ) {
    return { mime: "audio/flac", ext: "flac" };
  }

  if (has(0, "%PDF-")) {
    return { mime: "application/pdf", ext: "pdf" };
  }

  const text = new TextDecoder().decode(bytes.subarray(0, 500));

  if (/^\s*(?:<\?xml[^>]*>\s*)?<svg\b/i.test(text)) {
    const svg = new TextDecoder().decode(bytes);

    const active = [
      /<\s*(?:script|foreignObject|style|iframe|object|embed|animate|set)\b/i,
      /\son\w+\s*=/i,
      /\b(?:href|src)\s*=\s*["'](?!#)/i,
      /url\(\s*[^#]|<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i,
    ];

    if (active.some((pattern) => pattern.test(svg))) {
      invalid("SVG com conteúdo ativo.");
    }

    return { mime: "image/svg+xml", ext: "svg" };
  }

  return invalid("Tipo de arquivo não reconhecido.");
}
