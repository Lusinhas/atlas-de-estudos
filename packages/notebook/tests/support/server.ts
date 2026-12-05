import type { EncryptedRecord, VaultDeviceDto } from "@atlas/core";
import type { Profile } from "../../src/local";
import { stamp } from "./fixture";

export class VaultServer {
  id = "";
  devices = new Map<string, VaultDeviceDto>();
  payloads: string[] = [];
  received = 0;

  async handle(request: Request) {
    const url = new URL(request.url);
    const path = url.pathname;
    const body = request.body ? await request.text() : "{}";
    const data = JSON.parse(body);
    this.payloads.push(body);

    if (path === "/api/vaults" && request.method === "POST") {
      this.id = data.vaultId;
      this.add(data.device);

      return { vaultId: this.id, created: true, deletedAt: null };
    }

    if (
      url.searchParams.get("vaultId") !== this.id ||
      !request.headers.get("Authorization")?.startsWith("Bearer ")
    ) {
      return new Response(null, { status: 401 });
    }

    if (path.endsWith("/devices")) {
      return { device: this.add(data.device) };
    }

    if (path.includes("/devices/")) {
      const deviceId = path.split("/").at(-1) ?? "";
      const removed = this.devices.delete(deviceId);

      return { vaultId: this.id, deviceId, removed };
    }

    if (path.endsWith("/me") && request.method === "DELETE") {
      return { vaultId: this.id, deleted: true };
    }

    if (path.endsWith("/me")) {
      return {
        vaultId: this.id,
        createdAt: stamp,
        lastSeenAt: stamp,
        lastSyncAt: null,
        deletedAt: null,
        devices: [...this.devices.values()],
      };
    }

    if (path.endsWith("/pull")) {
      this.received++;

      return {
        vaultId: this.id,
        records: [],
        hasMore: false,
        nextCursor: null,
      };
    }

    if (path.endsWith("/push")) {
      const applied = data.records.map((row: EncryptedRecord) => ({
        ...row,
        serverUpdatedAt: stamp,
      }));

      return {
        vaultId: this.id,
        serverTime: stamp,
        applied,
        conflicts: [],
        unchanged: [],
      };
    }

    throw new Error("Rota inesperada no teste.");
  }

  private add(profile: Profile) {
    const device = { ...profile, createdAt: stamp, lastSeenAt: stamp };
    this.devices.set(device.id, device);

    return device;
  }
}
