import assert from "node:assert/strict";

import {
  createDeviceId,
  deriveVaultCredentials,
  type EncryptedRecord,
  formatSyncPhrase,
  generateVaultKey,
  parseSyncPhrase,
  syncPushResponseDtoSchema,
} from "@atlas/core";
import { origin } from "../../index";
import type { Service } from "../checks";

type Credentials = Awaited<ReturnType<typeof deriveVaultCredentials>>;

export class Device {
  readonly id = createDeviceId();

  private constructor(
    private site: Service,
    readonly access: Credentials,
  ) {}

  static async create(site: Service) {
    const key = generateVaultKey();
    const access = await deriveVaultCredentials(key);
    const client = new Device(site, access);
    const result = await client.request("cofres", {
      vaultId: access.vaultId,
      authHash: access.authHash,
      device: { id: client.id, name: "Leitura" },
    });

    assert.equal(result.status, 201);
    await result.body?.cancel();

    return { client, phrase: await formatSyncPhrase(key) };
  }

  static async join(site: Service, phrase: string) {
    const access = await deriveVaultCredentials(await parseSyncPhrase(phrase));
    const client = new Device(site, access);
    const reply = await client.request("cofres/aparelhos", {
      vaultId: access.vaultId,
      device: { id: client.id, name: "Revisão" },
    });

    assert.equal(reply.status, 200);
    await reply.body?.cancel();

    return client;
  }

  async push(records: EncryptedRecord[]) {
    const reply = await this.request("sincronizacao/enviar", {
      vaultId: this.access.vaultId,
      deviceId: this.id,
      records,
    });
    assert.equal(reply.status, 200);

    return syncPushResponseDtoSchema.parse(await reply.json());
  }

  request(path: string, payload?: unknown) {
    const url = new URL("/api/" + path, origin);
    const headers = new Headers({ "Content-Type": "application/json" });

    if (path !== "cofres") {
      headers.set("Authorization", "Bearer " + this.access.authToken);
      url.searchParams.set("cofreId", this.access.vaultId);
    }

    return this.site.fetch(url.href, {
      method: payload ? "POST" : "GET",
      body: payload ? JSON.stringify(payload) : undefined,
      headers,
    });
  }
}
