import type { EncryptedRecord } from "../../src";

export const master = Uint8Array.from({ length: 32 }, (_, index) => 255 - 3 * index);
export const phrase =
  "ATLAS1-ZZYFK-XQKY3-PYNSZ-4W7FD-QP6NT-B7WSJ-E6RF0-BVENQ-PJRTX-AX8MP-HCMGR";
export const atlasTwoPhrase =
  "ATLAS2-ZZYFK-XQKY3-PYNSZ-4W7FD-QP6NT-B7WSJ-E6RF0-BVENQ-PJRTX-AX8MP-H0S91-HD";
export const vaultId = "JV3G70AGT8G728PWVS6KG0STZD";
export const recordsHex =
  "da0fc91d960bc2eb15ada9342f2a52fad7063fc1ecce9f29241ed1a7c46ed848";
export const authHash =
  "cdcb10e9d64f0852fefb600b2edc6ff1e5ac629cddf98b4d727ce74e5fe93e92";
export const note = { texto: "Capítulo três", lista: [8, 13, 21] };
export const record: EncryptedRecord = {
  collection: "note",
  recordId: "p57",
  version: 4,
  updatedAt: "2024-04-09T20:10:00.000Z",
  deviceId: "aluno-antigo",
  iv: "AQIICw8TFxgc_wAy",
  ciphertext:
    "8-q9gLnC678F8tjZNr7sRo_1jTcSOsGOHR4bV_uLOyvk4ouUmV5KCscmcyKY41acvV4vW4uuiLPwH3pEbA",
};
