import { apiErrorDtoSchema, syncPushResponseDtoSchema } from "@atlas/core";
import { type Client, confirm } from "../fixtures";

export const id = "01C2R5CCAS092ZG1BS2YX2FW91";
export const device = "tablet-sala";
const date = "2026-01-02T12:00:00.000Z";

export function sealed(recordId: string, version = 1, ciphertext = "bloco-cifrado") {
  return {
    collection: "note",
    recordId,
    deviceId: device,
    iv: "nonce",
    updatedAt: date,
    deletedAt: null,
    ciphertext,
    version,
  };
}

export async function push(client: Client, records: ReturnType<typeof sealed>[]) {
  return syncPushResponseDtoSchema.parse(await submit(client, records, 200));
}

export async function rejected(client: Client, records: ReturnType<typeof sealed>[]) {
  return apiErrorDtoSchema.parse(await submit(client, records, 401));
}

function submit(client: Client, records: ReturnType<typeof sealed>[], status: number) {
  return client.json("sincronizacao/enviar", "POST", payload(records), status);
}

export async function streamed(client: Client, records: ReturnType<typeof sealed>[]) {
  const response = await client.call("sincronizacao/enviar", "POST", payload(records));
  const reader = response.body?.getReader();
  confirm(response.ok && reader, "Envio com resposta progressiva");
  confirm(
    response.headers.get("content-type") === "application/json" &&
      response.headers.get("cache-control") === "no-store" &&
      response.headers.get("x-content-type-options") === "nosniff" &&
      response.headers.has("x-request-id"),
    "O fluxo mantém os cabeçalhos da resposta JSON privada",
  );
  const head = await textChunk(reader);
  const suffix = ',"conflicts":[';
  confirm(head.endsWith(suffix), "Cabeçalho da resposta JSON");
  const summary = syncPushResponseDtoSchema.parse(
    JSON.parse(`${head.slice(0, -suffix.length)},"conflicts":[]}`),
  );

  return { reader, summary };
}

export async function textChunk(reader: ReadableStreamDefaultReader<Uint8Array>) {
  const chunk = await reader.read();
  confirm(!chunk.done, "Resposta JSON chegou completa até o trecho esperado");

  return new TextDecoder().decode(chunk.value);
}

export async function conflictChunk(reader: ReadableStreamDefaultReader<Uint8Array>) {
  const chunk = (await textChunk(reader)).replace(/^,/, "");

  return syncPushResponseDtoSchema.shape.conflicts.element.parse(JSON.parse(chunk));
}

function payload(records: ReturnType<typeof sealed>[]) {
  return { cofreId: id, aparelhoId: device, registros: records };
}
