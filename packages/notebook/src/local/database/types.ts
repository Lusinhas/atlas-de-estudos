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

export interface Vault {
  vaultId: string;
  phrase: string;
  createdAt: string;
}

export interface SyncState {
  cursor: string | null;
  lastSyncAt?: string;
}

export interface Profile {
  device: Device;
  owner: string;
  vault?: Vault;
  sync?: SyncState;
}
