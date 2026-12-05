import { Client, confirm } from "../fixtures";
import { boundedBindings } from "../fixtures/database";
import { revokedStream } from "./pages";
import {
  conflictChunk,
  device,
  id,
  push,
  sealed,
  streamed,
  textChunk,
} from "./records";

export async function largeBatch(client: Client) {
  const encoded = "A".repeat(160_000);
  const all = Array.from({ length: 16 }, (_, index) =>
    sealed(`rascunho-${String(index).padStart(2, "0")}`, 1, encoded),
  );
  const first = sealed("rascunho-00", 1, encoded);
  const last = sealed("rascunho-15", 2, encoded);
  const limited = new Client({ ...client.env, DB: boundedBindings(client.env.DB) });
  limited.headers = new Headers(client.headers);
  await push(limited, [first, last]);

  const stored = await push(limited, all);
  const expected = all.slice(1, -1).map(({ recordId }) => recordId);

  confirm(
    stored.applied.map(({ recordId }) => recordId).join() === expected.join(),
    "O lote confirma os registros na ordem de envio",
  );
  confirm(
    new Set(stored.applied.map(({ serverUpdatedAt }) => serverUpdatedAt)).size === 1,
    "As gravações do lote compartilham o cursor de atualização",
  );
  confirm(
    stored.unchanged.length === 1 && stored.unchanged[0]?.recordId === first.recordId,
    "Reenvio sem alteração",
  );
  confirm(
    stored.conflicts.length === 1 &&
      stored.conflicts[0]?.server.version === last.version,
    "Versão mais recente",
  );
}

export async function largeConflicts(client: Client) {
  const ciphertext = "B".repeat(190_000);
  const records = Array.from({ length: 180 }, (_, i) => sealed(`texto-${i}`));
  const first = records[0];
  const last = records.at(-1);
  confirm(first && last, "Existem registros em conflito");
  await seedConflicts(
    client,
    records.map(({ recordId }) => recordId),
    ciphertext,
  );
  const winner = sealed("novo-envio");
  const batch = [winner, ...records];
  const { reader, summary } = await streamed(client, batch);
  confirm(summary.applied[0]?.recordId === winner.recordId, "A alteração foi gravada");
  await push(client, [sealed(last.recordId, 3, ciphertext)]);

  for (const [index, { recordId }] of records.entries()) {
    const item = await conflictChunk(reader);
    confirm(
      item.recordId === recordId && item.server.ciphertext === ciphertext,
      "Cada rascunho retorna completo e na ordem do envio",
    );
    confirm(
      item.server.version === (index === records.length - 1 ? 3 : 2),
      "Alteração posterior preserva a versão mais recente",
    );
  }

  confirm(
    (await textChunk(reader)) === "]}" && (await reader.read()).done,
    "Resposta de mais de 32 MiB chegou até o final",
  );

  const retry = await streamed(client, batch);
  confirm(
    retry.summary.unchanged[0]?.recordId === winner.recordId,
    "Reenvio idempotente",
  );
  await retry.reader.cancel();

  const replay = await push(client, [winner, first]);
  confirm(
    replay.unchanged.length === 1 && replay.conflicts[0]?.recordId === first.recordId,
    "Cancelar a leitura mantém a gravação e permite retomar conflitos",
  );
  await revokedStream(client, batch);
}

async function seedConflicts(client: Client, ids: string[], ciphertext: string) {
  const when = new Date().toISOString();
  await client.env.DB.prepare(`INSERT INTO vault_records(vault_id,collection,record_id,
    device_id,ciphertext,iv,version,updated_at,server_updated_at)
    SELECT ?,'note',value,?,?,'nonce',2,?,? FROM json_each(?)`)
    .bind(id, device, ciphertext, when, when, JSON.stringify(ids))
    .run();
}
