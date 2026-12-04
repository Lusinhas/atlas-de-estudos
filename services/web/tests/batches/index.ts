import type { ArchivePartSection } from "@atlas/authoring";
import { TarBatch } from "../../src/pages/editor/archives/batches/tar";

export async function specimen(
  number: number,
  section: ArchivePartSection,
  revision: string,
) {
  const tar = new TarBatch();
  const manifest = {
    format: "atlas-package",
    source: "atlas",
    version: 1,
    files: { [section]: `content/${section}.json` },
    volume: { number, section, revision },
  };
  tar.add("manifest.json", new Blob([JSON.stringify(manifest)]));
  const bytes = await tar.finish().arrayBuffer();
  const name = `atlas-${String(number).padStart(5, "0")}-${section}.tar.gz`;

  return new File([new Uint8Array(Bun.gzipSync(bytes))], name);
}
