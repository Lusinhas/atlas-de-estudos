import {
  type EncryptedRecord,
  syncPullResponseDtoSchema,
  syncPushResponseDtoSchema,
  vaultCreateResponseDtoSchema,
  vaultDeleteResponseDtoSchema,
  vaultDeviceDeleteResponseDtoSchema,
  vaultDeviceResponseDtoSchema,
  vaultStatusDtoSchema,
} from "@atlas/core";
import type { Profile } from "../../local";
import { type Access, request, VaultGone } from "./request";

export function register(vaultId: string, authHash: string, device: Profile) {
  return request("vaults", vaultCreateResponseDtoSchema, {
    method: "POST",
    body: { vaultId, authHash, device },
  });
}

export class RemoteVault {
  constructor(private readonly access: Access) {}

  async information() {
    const info = await request("vaults/me", vaultStatusDtoSchema, {
      access: this.access,
    });

    this.verify(info.vaultId);

    return info;
  }

  async membership(deviceId: string) {
    const info = await this.information();

    if (!info.devices.some(({ id }) => id === deviceId)) {
      throw new Error("Este aparelho foi desconectado do cofre.");
    }

    return info;
  }

  saveDevice(device: Profile) {
    return request("vaults/devices", vaultDeviceResponseDtoSchema, {
      access: this.access,
      method: "POST",
      body: { vaultId: this.access.vaultId, device },
    });
  }

  removeDevice(id: string) {
    const path = `vaults/devices/${encodeURIComponent(id)}`;

    return request(path, vaultDeviceDeleteResponseDtoSchema, {
      access: this.access,
      method: "DELETE",
    });
  }

  async erase(deviceId: string) {
    try {
      await this.membership(deviceId);
      const deleted = await request("vaults/me", vaultDeleteResponseDtoSchema, {
        access: this.access,
        method: "DELETE",
      });
      this.verify(deleted.vaultId);
    } catch (error) {
      if (!(error instanceof VaultGone) || error.vaultId !== this.access.vaultId) {
        throw error;
      }
    }
  }

  pull(cursor: string | null) {
    const query = { limit: "40", ...(cursor ? { cursor } : {}) };

    return request("sync/pull", syncPullResponseDtoSchema, {
      access: this.access,
      query,
    });
  }

  push(deviceId: string, records: EncryptedRecord[]) {
    return request("sync/push", syncPushResponseDtoSchema, {
      access: this.access,
      method: "POST",
      body: { vaultId: this.access.vaultId, deviceId, records },
    });
  }

  private verify(id: string) {
    if (id !== this.access.vaultId) {
      throw new Error("O serviço retornou outro cofre.");
    }
  }
}
