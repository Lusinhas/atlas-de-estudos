const unavailable = "Não foi possível concluir esta ação.";

export class IdentityError extends Error {
  constructor(
    readonly status: number,
    readonly code: string | undefined,
    message: string,
  ) {
    super(message);
  }
}

export function read<T>(path: string): Promise<T> {
  return request(path, "GET");
}

export function submit<T>(
  path: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  return request(path, "POST", body, signal);
}

export function updateUsername(username: string | null, signal: AbortSignal) {
  return request<{ username: string | null }>("profile", "PATCH", { username }, signal);
}

async function request<T>(
  path: string,
  method: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  if (!/^[a-z-]+(?:\/[a-z-]+)*$/.test(path)) {
    throw new TypeError("Endereço de conta inválido.");
  }

  const response = await fetch(`/api/student/${path}`, {
    method,
    signal,
    credentials: "same-origin",
    mode: "same-origin",
    redirect: "error",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json().catch((error: unknown) => {
    if (signal?.aborted) {
      throw error;
    }

    throw new IdentityError(response.status, undefined, unavailable);
  });

  if (!response.ok) {
    const error = result?.error;
    const code = typeof error?.code === "string" ? error.code : undefined;
    const message =
      typeof error?.message === "string" && error.message ? error.message : unavailable;

    throw new IdentityError(response.status, code, message);
  }

  return result;
}
