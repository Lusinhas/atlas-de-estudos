import { apiErrorDtoSchema, syncPushResponseDtoSchema } from "@atlas/core";
import type { Client } from "../fixtures";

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
  return client.json(
    "sincronizacao/enviar",
    "POST",
    {
      cofreId: id,
      aparelhoId: device,
      registros: records,
    },
    status,
  );
}
