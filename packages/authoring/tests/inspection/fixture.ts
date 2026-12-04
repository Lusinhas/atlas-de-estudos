import type { ArchivePartSection } from "../../src";

export function manifest(number: number, section: ArchivePartSection, revision = "v1") {
  return {
    format: "atlas-package",
    version: 1,
    source: "atlas",
    volume: { section, number, revision },
    files: { [section]: `content/${section}.json` },
  };
}

export function archive(
  filename: string,
  payload: unknown,
  entry = "manifest.json",
  extra = new Uint8Array(),
) {
  const data = new TextEncoder().encode(JSON.stringify(payload));
  const size = Math.ceil(data.length / 512) * 512;
  const tar = new Uint8Array(512 + size + extra.length + 1024);
  const header = tar.subarray(0, 512);
  const put = (offset: number, value: string) =>
    header.set(new TextEncoder().encode(value), offset);

  put(0, entry);
  put(124, data.length.toString(8).padStart(11, "0"));
  put(148, "        ");
  put(156, "0");
  put(257, "ustar");

  const sum = header.reduce((a, b) => a + b, 0);

  put(148, sum.toString(8).padStart(6, "0") + "\0 ");
  tar.set(data, 512);
  tar.set(extra, 512 + size);

  return new File([Bun.gzipSync(tar)], filename);
}
