import { apiErrorDtoSchema } from "@atlas/core";
import { apiFetch } from "@atlas/transport";

export class VaultGone extends Error {
  constructor(readonly vaultId: string) {
    super("Este cofre foi excluído.");
  }
}

export class PushTooLarge extends Error {
  constructor() {
    super("O lote de sincronização excede o limite do serviço.");
  }
}

export interface Access {
  vaultId: string;
  authToken: string;
}

interface Options {
  access?: Access;
  method?: "POST" | "DELETE";
  body?: Record<string, unknown>;
  query?: Record<string, string>;
}

export async function request<T>(
  path: string,
  schema: { parse(value: unknown): T },
  options: Options = {},
): Promise<T> {
  const headers = new Headers({ Accept: "application/json" });
  const query = new URLSearchParams(options.query);

  if (options.access) {
    headers.set("Authorization", `Bearer ${options.access.authToken}`);
    query.set("vaultId", options.access.vaultId);
  }

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  const suffix = query.size ? `?${query}` : "";
  const response = await apiFetch(`/api/${path}${suffix}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
  });

  if (!response.ok) {
    if (path === "sync/push" && response.status === 413) {
      throw new PushTooLarge();
    }
    if (
      options.access &&
      response.status === 410 &&
      (await confirmsErasure(response))
    ) {
      throw new VaultGone(options.access.vaultId);
    }

    const auth = response.status === 401 || response.status === 403;
    throw new Error(
      auth
        ? "Acesso ao cofre recusado."
        : "O serviço de sincronização está indisponível.",
    );
  }

  return schema.parse(await response.json());
}

async function confirmsErasure(response: Response) {
  const contentType = response.headers.get("Content-Type")?.split(";")[0]?.trim();

  if (contentType?.toLowerCase() !== "application/json") {
    return false;
  }

  const error = apiErrorDtoSchema.safeParse(await response.json().catch(() => null));

  return error.success && error.data.error.code === "VAULT_GONE";
}
