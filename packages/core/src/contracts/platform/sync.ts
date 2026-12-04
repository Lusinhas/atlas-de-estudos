import { z } from "zod";
import { encryptedRecordSchema, vaultCollectionSchema } from "../../vault";
import { instant, nullableText, number, text } from "../fields";

const vault = z.object({ vaultId: text });
const record = z.object({ recordId: text, collection: vaultCollectionSchema });

export const syncRecordDtoSchema = encryptedRecordSchema.extend({
  serverUpdatedAt: instant,
});
export const vaultDeviceDtoSchema = z.object({
  id: text,
  name: text,
  createdAt: instant,
  lastSeenAt: instant,
  platform: nullableText,
});
export const vaultStatusDtoSchema = vault.extend({
  createdAt: instant,
  lastSeenAt: instant,
  lastSyncAt: instant.nullable(),
  deletedAt: instant.nullable(),
  devices: vaultDeviceDtoSchema.array(),
});
export const vaultCreateResponseDtoSchema = vault.extend({
  created: z.boolean(),
  deletedAt: instant.nullable(),
});
export const vaultDeviceResponseDtoSchema = z.object({ device: vaultDeviceDtoSchema });
export const vaultDeviceDeleteResponseDtoSchema = vault.extend({
  deviceId: text,
  removed: z.boolean(),
});
export const vaultDeleteResponseDtoSchema = vault.extend({ deleted: z.literal(true) });

export const syncPushResponseDtoSchema = vault.extend({
  serverTime: instant,
  applied: record.extend({ serverUpdatedAt: instant, version: number }).array(),
  unchanged: record.array(),
  conflicts: record.extend({ server: syncRecordDtoSchema }).array(),
});
export const syncPullResponseDtoSchema = vault.extend({
  hasMore: z.boolean(),
  nextCursor: nullableText,
  records: syncRecordDtoSchema.array(),
});

export type SyncRecordDto = z.infer<typeof syncRecordDtoSchema>;
export type VaultDeviceDto = z.infer<typeof vaultDeviceDtoSchema>;
export type VaultStatusDto = z.infer<typeof vaultStatusDtoSchema>;
export type VaultCreateResponseDto = z.infer<typeof vaultCreateResponseDtoSchema>;
export type VaultDeviceResponseDto = z.infer<typeof vaultDeviceResponseDtoSchema>;
export type VaultDeviceDeleteResponseDto = z.infer<
  typeof vaultDeviceDeleteResponseDtoSchema
>;
export type VaultDeleteResponseDto = z.infer<typeof vaultDeleteResponseDtoSchema>;
export type SyncPushResponseDto = z.infer<typeof syncPushResponseDtoSchema>;
export type SyncPullResponseDto = z.infer<typeof syncPullResponseDtoSchema>;
