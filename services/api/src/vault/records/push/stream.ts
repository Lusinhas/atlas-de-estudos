import { json, now } from "../../../runtime";
import { loadConflicts, type Reference, type Report } from "./changes";

const windowSize = 40;
const conflictQueries = 46;

export function pushResponse(
  db: D1DatabaseSession,
  vaultId: string,
  device: string,
  { conflicts, ...report }: Report,
) {
  const summary = { vaultId, ...report, serverTime: now() };

  if (!conflicts.length) {
    return json({ ...summary, conflicts: [] });
  }

  const chunks = writeConflicts(
    db,
    vaultId,
    device,
    conflicts,
    JSON.stringify(summary),
  );
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const next = await chunks.next();

      if (next.done) {
        controller.close();
      } else {
        controller.enqueue(encoder.encode(next.value));
      }
    },
    async cancel() {
      await chunks.return(undefined);
    },
  });

  return new Response(stream, { headers: { "content-type": "application/json" } });
}

async function* writeConflicts(
  db: D1DatabaseSession,
  id: string,
  device: string,
  conflicts: Reference[],
  summary: string,
) {
  yield `${summary.slice(0, -1)},"conflicts":[`;
  let offset = 0;
  let queriesLeft = conflictQueries;

  while (offset < conflicts.length) {
    const refs = conflicts.slice(offset, offset + windowSize);
    const minimum = Math.ceil((conflicts.length - offset) / queriesLeft);
    const page = await loadConflicts(db, id, device, refs, minimum);
    queriesLeft--;

    if (page.length < minimum || page.some((row, index) => row.position !== index)) {
      throw new Error("O acesso ao cofre mudou durante a leitura dos conflitos.");
    }

    for (const { position, ...server } of page) {
      const { collection, recordId } = server;
      const text = JSON.stringify({ collection, recordId, server });
      yield offset + position ? `,${text}` : text;
    }

    offset += page.length;
  }

  yield "]}";
}
