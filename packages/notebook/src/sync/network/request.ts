import { apiFetch } from "@atlas/transport";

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
    query.set("cofreId", options.access.vaultId);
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
    const auth = response.status === 401 || response.status === 403;
    throw new Error(
      auth
        ? "Acesso ao cofre recusado."
        : "O serviço de sincronização está indisponível.",
    );
  }

  return schema.parse(await response.json());
}
