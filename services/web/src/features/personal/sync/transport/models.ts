import type { Device } from "../../state";
import type { WireRecord } from "../cipher";

export type Vault = {
  vaultId: string;
  deletedAt: string | null;
  lastSyncAt: string | null;
  devices: (Device & { createdAt: string; lastSeenAt: string })[];
};

export type PushResponse = {
  vaultId: string;
  applied: { recordId: string; collection: string; version: number }[];
  unchanged: { recordId: string; collection: string }[];
  conflicts: { recordId: string; collection: string; server: WireRecord }[];
};

export class SyncError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export type PullResponse = {
  vaultId: string;
  hasMore: boolean;
  nextCursor: string | null;
  records: WireRecord[];
};
