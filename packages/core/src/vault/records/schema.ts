import { z } from "zod";

export const vaultCollectionSchema = z.enum([
  "note",
  "answer",
  "bookmark",
  "progress",
  "essay",
  "training",
  "setting",
]);
export type VaultCollection = z.infer<typeof vaultCollectionSchema>;
export const vaultIdentifierSchema = z
  .string()
  .regex(/^[0123456789ABCDEFGHJKMNPQRSTVWXYZ]{20,40}$/);
export const deviceIdentifierSchema = z.string().min(8).max(80);

export const encryptedRecordSchema = z.object({
  recordId: z.string().min(1).max(120),
  collection: vaultCollectionSchema,
  deviceId: deviceIdentifierSchema,
  version: z.int().positive(),
  updatedAt: z.iso.datetime(),
  deletedAt: z.iso.datetime().nullish(),
  iv: z.string().min(1).max(64),
  ciphertext: z.string().min(1).max(200_000),
});
export type EncryptedRecord = z.infer<typeof encryptedRecordSchema>;

export const vaultCreateSchema = z.object({
  device: z.object({
    id: deviceIdentifierSchema,
    name: z.string().min(1).max(80),
    platform: z.string().max(80).optional(),
  }),
  vaultId: vaultIdentifierSchema,
  authHash: z.string().regex(/^[a-f0-9]{64}$/),
});

export const syncPushSchema = z.object({
  vaultId: vaultIdentifierSchema,
  deviceId: deviceIdentifierSchema,
  records: encryptedRecordSchema.array().max(500),
});

export const syncPullSchema = z.object({
  vaultId: vaultIdentifierSchema,
  limit: z.coerce.number().int().min(1).max(1000).default(500),
  cursor: z.string().max(200).optional(),
});

export type SyncEnvelope = { vaultId: string; authHash: string; authToken: string };
export type SyncStatus = {
  vaultId: string;
  lastSyncAt: string | null;
  devices: Array<{
    id: string;
    name: string;
    platform: string | null;
    createdAt: string;
    lastSeenAt: string;
  }>;
};
