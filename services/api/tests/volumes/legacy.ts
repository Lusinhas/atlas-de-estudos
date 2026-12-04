import { tar, untar } from "../../src/admin/transfer/archive/tar";
import type { Client } from "../fixtures";

export async function verifyEssays(client: Client, ids: string[]) {
  await client.json(`redacoes/${ids[0]}`);
  await client.json(`redacoes/${ids[1]}`, "GET", undefined, 409);
}

export async function legacyEssay(blob: Blob) {
  const data = await new Response(
    blob.stream().pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
  const files = untar(new Uint8Array(data));
  const path = "content/essays.json";
  const rows: Record<string, unknown>[] = JSON.parse(
    new TextDecoder().decode(files.get(path)),
  );

  for (const row of rows) {
    delete row.metadata;
  }

  files.set(path, new TextEncoder().encode(JSON.stringify(rows)));

  return new Response(tar(files)).blob();
}
