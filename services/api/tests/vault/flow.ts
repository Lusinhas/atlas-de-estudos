import { syncPullResponseDtoSchema, vaultStatusDtoSchema } from "@atlas/core";
import { digest } from "../../src/runtime";
import { type Client, confirm } from "../fixtures";
import { bytePages } from "./pages";
import { device, id, push, rejected, sealed } from "./records";
import { largeBatch, largeConflicts } from "./volume";

export async function synchronization(client: Client) {
  const token = crypto.randomUUID();
  const hash = await digest(token);
  const creation = {
    cofreId: id,
    chaveDeAcesso: hash,
    aparelho: { id: device, nome: "Tablet" },
  };

  await client.json("cofres", "POST", creation, 201);
  const again = await client.json("cofres", "POST", creation);
  confirm(again.created === false, "Criação idempotente");

  const status = await client.read(vaultStatusDtoSchema, "cofres/autenticar", "POST", {
    cofreId: id,
    chaveDeAcesso: hash,
  });
  confirm(status.devices[0]?.id === device, "Autenticação compatível com a frase");

  client.headers.set("authorization", `Bearer ${hash}`);
  await rejected(client, [sealed("A")]);
  client.headers.set("authorization", `Bearer ${token}`);

  const initial = await push(client, [sealed("A"), sealed("B")]);
  confirm(initial.applied.length === 2, "Inclusão de registros cifrados");
  confirm(
    (await push(client, [sealed("A")])).unchanged.length === 1,
    "Reenvio idêntico",
  );

  const [left, right] = await Promise.all([
    push(client, [sealed("A", 2, "primeiro")]),
    push(client, [sealed("A", 2, "segundo")]),
  ]);
  confirm(left.applied.length + right.applied.length === 1, "Conflito concorrente");
  confirm(
    (await push(client, [sealed("A", 1)])).conflicts.length === 1,
    "Versão antiga",
  );

  const path = `sincronizacao/receber?cofreId=${id}&limite=1`;
  const page = await client.read(syncPullResponseDtoSchema, path);
  confirm(page.nextCursor, "Cursor de continuação");
  const next = await client.read(
    syncPullResponseDtoSchema,
    `${path}&cursor=${encodeURIComponent(page.nextCursor)}`,
  );
  confirm(page.hasMore && !next.hasMore, "Paginação em dois aparelhos");
  confirm(
    page.records[0]?.recordId !== next.records[0]?.recordId,
    "Cursor sem duplicação",
  );

  const equivalent = await client.read(
    syncPullResponseDtoSchema,
    "sincronizacao/receber",
    "POST",
    {
      cofreId: id,
      cursor: page.nextCursor,
      limite: 1,
    },
  );
  confirm(
    equivalent.records[0]?.recordId === next.records[0]?.recordId,
    "Cursor no POST",
  );

  await bytePages(client, next.nextCursor);
  await largeBatch(client);
  await largeConflicts(client);
  await rejected(client, [sealed("C")]);
  await client.json(`cofres/meu?cofreId=${id}`, "DELETE");
  await client.json(`cofres/meu?cofreId=${id}`, "GET", undefined, 410);
  confirm(
    !(await client.env.DB.prepare("SELECT record_id FROM vault_records").first()),
    "Exclusão dos registros do estudante",
  );
}
