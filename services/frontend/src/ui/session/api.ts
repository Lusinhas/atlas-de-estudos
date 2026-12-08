export const sameOrigin: RequestInit = {
  credentials: "same-origin",
  mode: "same-origin",
  redirect: "error",
  cache: "no-store",
  referrerPolicy: "no-referrer",
};

const unavailable = "Não foi possível concluir a ação.";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string,
  ) {
    super(message);
  }
}

export async function json(path: string, init: RequestInit = {}, fallback?: string) {
  const response = await fetch(path, { ...sameOrigin, ...init });

  return parse(response, fallback);
}

export async function parse(response: Response, fallback = unavailable) {
  const body = await response.json().catch(() => undefined);

  if (!response.ok || body === undefined) {
    throw failure(response.status, body, fallback);
  }

  return body;
}

export function failure(status: number, body: unknown, fallback = unavailable) {
  const error = (body as { error?: { message?: unknown; code?: unknown } })?.error;
  const message =
    typeof error?.message === "string" && error.message.trim()
      ? error.message
      : fallback;
  const code = typeof error?.code === "string" ? error.code : undefined;

  return new ApiError(status, message, code);
}
