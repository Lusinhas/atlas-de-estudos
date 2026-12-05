import { type Device, isObject } from "../../state";
import type { VaultKeys, WireRecord } from "../cipher";

import { type PullResponse, type PushResponse, SyncError, type Vault } from "./models";

export function createVault(keys: VaultKeys, device: Device) {
  return call<{ vaultId: string; created: boolean; deletedAt: string | null }>(
    "/api/vaults",
    undefined,
    { vaultId: keys.vaultId, authHash: keys.authHash, device },
  );
}

export function vaultStatus(keys: VaultKeys) {
  return call<Vault>(
    `/api/vaults/me?vaultId=${encodeURIComponent(keys.vaultId)}`,
    keys,
  );
}

export function addDevice(keys: VaultKeys, device: Device) {
  return call<{ device: Device }>(
    `/api/vaults/devices?vaultId=${encodeURIComponent(keys.vaultId)}`,
    keys,
    {
      vaultId: keys.vaultId,
      device,
    },
  );
}

export function push(keys: VaultKeys, deviceId: string, records: WireRecord[]) {
  return call<PushResponse>(
    `/api/sync/push?vaultId=${encodeURIComponent(keys.vaultId)}`,
    keys,
    {
      vaultId: keys.vaultId,
      deviceId,
      records,
    },
  );
}

export function pull(keys: VaultKeys, cursor: string | null) {
  const query = new URLSearchParams({ vaultId: keys.vaultId, limit: "100" });
  if (cursor !== null) {
    query.set("cursor", cursor);
  }

  return call<PullResponse>(`/api/sync/pull?${query}`, keys);
}

async function call<T>(path: string, keys?: VaultKeys, body?: unknown): Promise<T> {
  const headers = new Headers({ Accept: "application/json" });
  if (keys) {
    headers.set("Authorization", `Bearer ${keys.authToken}`);
  }
  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(path, {
    method: body !== undefined ? "POST" : "GET",
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
    credentials: "omit",
  });
  const data: unknown = await response.json().catch(() => null);

  if (!response.ok || !isObject(data)) {
    const message =
      isObject(data) && isObject(data.error) ? data.error.message : undefined;
    throw new SyncError(
      response.status,
      typeof message === "string" ? message : "Não foi possível acessar o cofre.",
    );
  }

  return data as T;
}
