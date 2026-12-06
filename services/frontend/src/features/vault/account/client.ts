import type { Device } from "~/features/notebook/database";
import type { Identity } from "~/features/vault/identity";

export interface RemoteState {
  vaultId: string;
  devices: Device[];
  lastSyncAt: string | null;
}

export class RemoteError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string,
  ) {
    super(message);
  }
}

export class VaultClient {
  constructor(readonly identity: Identity) {}

  async request<T>(path: string, method = "GET", body?: unknown, search = "") {
    const query = new URLSearchParams(search);

    query.set("vaultId", this.identity.vaultId);

    const response = await fetch(`/api/${path}?${query}`, {
      method,
      mode: "same-origin",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      headers: {
        Authorization: `Bearer ${this.identity.token}`,
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    const result = await response.json();

    if (!response.ok) {
      throw new RemoteError(
        response.status,
        result.error?.message ?? "Não foi possível acessar o cofre.",
        result.error?.code,
      );
    }

    return result as T;
  }

  current() {
    return this.request<RemoteState>("vaults/me");
  }

  register(device: Device) {
    return this.request("vaults/devices", "POST", {
      vaultId: this.identity.vaultId,
      device,
    });
  }
}
