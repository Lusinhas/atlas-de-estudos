import { type Entries, tar, utf8 } from "../../src/admin/transfer/archive";

export const filename = "midia/conteudo.pdf";
export const text = "%PDF-1.7 arquivo do Atlas";
const bytes = utf8.encode(text);

export async function mediaPackage(key: string | null, volume: boolean) {
  const records = [record(key)];
  const files: Entries = new Map([[filename, bytes]]);
  const manifest = { format: "atlas-package", version: 1 };
  const header = volume
    ? {
        ...manifest,
        volume: { section: "assets", number: 1, revision: `${"0".repeat(32)}-1` },
      }
    : { ...manifest, assets: records };

  files.set("manifest.json", utf8.encode(JSON.stringify(header)));

  if (volume) {
    files.set("content/assets.json", utf8.encode(JSON.stringify(records)));
  }

  return uploadPackage(files);
}

export function incompletePackage(key: string, volume: boolean) {
  const draft = utf8.encode("%PDF-1.7 rascunho");
  const asset = { ...record(key), bytes: draft.length };
  const other = { ...record("media/segunda.pdf"), path: "midia/segunda.pdf" };
  const manifest = { format: "atlas-package", version: 1 };
  const files: Entries = new Map([[filename, draft]]);

  if (volume) {
    const part = { section: "assets", number: 1, revision: `${"0".repeat(32)}-1` };
    files.set(
      "manifest.json",
      utf8.encode(JSON.stringify({ ...manifest, volume: part })),
    );
    files.set("content/assets.json", utf8.encode(JSON.stringify([asset, other])));
    files.set(other.path, draft);
  } else {
    const invalid = { ...manifest, assets: [asset], lessons: [{}] };
    files.set("manifest.json", utf8.encode(JSON.stringify(invalid)));
  }

  return uploadPackage(files);
}

async function uploadPackage(files: Entries) {
  const form = new FormData();
  form.set("file", await new Response(tar(files)).blob(), "aulas.tar.gz");

  return form;
}

export function record(key: string | null) {
  return {
    id: crypto.randomUUID(),
    ...(key !== null && { key }),
    path: filename,
    bytes: bytes.length,
    mime: "application/pdf",
    alt: "Texto",
    sourcePath: null,
    caption: null,
    credit: null,
    blurhash: null,
    width: null,
    height: null,
    createdAt: "2025-01-01T00:00:00.000Z",
  };
}
