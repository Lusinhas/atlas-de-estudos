import { form, invalid } from "../../../runtime";
import { budget, type Entries, entry, inflate } from "./entries";
import { untar } from "./tar";
import { unzip } from "./zip";

export async function files(request: Request) {
  const data = await form(request, budget);
  const fields = data.values() as Iterable<string | File>;
  const uploads = Array.from(fields).filter((value) => typeof value !== "string");

  if (uploads.length === 0) {
    invalid();
  }

  const result: Entries = new Map();

  for (const upload of uploads) {
    const bytes = new Uint8Array(await upload.arrayBuffer());

    if (uploads.length === 1 && !upload.name.endsWith(".json")) {
      return unpack(bytes);
    }

    entry(result, upload.name, bytes);
  }

  return result;
}

function unpack(bytes: Uint8Array<ArrayBuffer>) {
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
    return unzip(bytes);
  }

  if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
    return inflate(bytes, "gzip").then(untar);
  }

  return untar(bytes);
}
