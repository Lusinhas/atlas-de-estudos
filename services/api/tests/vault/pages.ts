import { syncPullResponseDtoSchema } from "@atlas/core";
import { pull } from "../../src/vault/records";
import { type Client, confirm, origin } from "../fixtures";
import { device, id, push, sealed, streamed } from "./records";

export async function bytePages(client: Client, initial: string | null) {
  const answer = { ...sealed("C"), collection: "answer" };
  const items = [answer, sealed("C"), sealed("D")];
  await push(client, items);
  let cursor = initial;

  for (const [index, { recordId, collection }] of items.entries()) {
    const page = await read(client, cursor, index === 0 ? 1 : 1200);
    const record = page.records[0];
    const hasMore = index < items.length - 1;

    confirm(page.records.length === 1, "Limite de bytes por página");
    confirm(
      record?.recordId === recordId && record.collection === collection,
      "Cursores respeitam a coleção em caso de empate",
    );
    confirm(page.hasMore === hasMore, "Há mais páginas");
    confirm(page.nextCursor && page.nextCursor !== cursor, "O cursor avança");
    cursor = page.nextCursor;
  }

  const empty = await read(client, cursor, 1200);
  confirm(!empty.hasMore && !empty.records.length, "A leitura termina");
  confirm(empty.nextCursor === cursor, "Último cursor preservado");
}

async function read(client: Client, cursor: string | null, budget: number) {
  const path = ["sincronizacao", "receber"];
  const url = new URL(`/api/${path.join("/")}`, origin);
  url.searchParams.set("cofreId", id);
  url.searchParams.set("limite", "2");

  if (cursor) {
    url.searchParams.set("cursor", cursor);
  }

  const request = new Request(url.href, { headers: client.headers });
  const response = await pull(
    { env: client.env, path, query: url.searchParams, request },
    budget,
  );

  return syncPullResponseDtoSchema.parse(await response.json());
}

export async function revokedStream(
  client: Client,
  records: ReturnType<typeof sealed>[],
) {
  const { reader } = await streamed(client, records);
  await client.json(`cofres/aparelhos/${device}?cofreId=${id}`, "DELETE");
  let failed = false;

  try {
    for (let count = 0; count <= 40; count++) {
      if ((await reader.read()).done) {
        break;
      }
    }
  } catch {
    failed = true;
  } finally {
    if (!failed) {
      await reader.cancel();
    }
  }

  confirm(failed, "O servidor interrompe o fluxo após a revogação do aparelho");
}
