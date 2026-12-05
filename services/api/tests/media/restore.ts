import { type Entries, tar, utf8 } from "../../src/admin/transfer/archive";
import { manifest } from "../../src/admin/transfer/volumes/planning";
import { record } from "./packages";

export async function mediaBatch(
  keys: string[],
  text: string,
  volume: boolean,
  id?: string,
) {
  const files: Entries = new Map();
  const records = keys.map((key, index) => {
    const bytes = utf8.encode(`%PDF-1.7 ${text} ${index}`);
    const path = `midia/item-${index}.pdf`;
    files.set(path, bytes);

    return { ...record(key), ...(id && { id }), path, bytes: bytes.length };
  });
  const header = volume
    ? manifest("assets", 1, `${"0".repeat(32)}-1`)
    : JSON.stringify({ format: "atlas-package", version: 1, assets: records });
  files.set("manifest.json", utf8.encode(header));

  if (volume) {
    files.set("content/assets.json", utf8.encode(JSON.stringify(records)));
  }

  const form = new FormData();
  form.set("file", await new Response(tar(files)).blob(), "media.tar.gz");

  return form;
}
