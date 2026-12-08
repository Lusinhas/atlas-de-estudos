export type Fields = Record<string, unknown>;

export interface Entry {
  collection: string;
  recordId: string;
  value: Fields;
  deviceId: string;
  updatedAt: string;
  deletedAt: string | null;
  version: number;
  dirty: boolean;
  baseVersion?: number;
}

export interface Device {
  id: string;
  name: string;
  platform: string;
}

export interface SyncState {
  cursor: string | null;
  lastSyncAt?: string;
  account?: boolean;
  epoch?: string;
}

export interface Profile {
  device: Device;
  owner: string;
  sync?: SyncState;
  import?: "done" | "later";
}
