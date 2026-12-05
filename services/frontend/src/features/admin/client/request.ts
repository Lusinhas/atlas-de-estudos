export class AdminError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function adminFetch(path: string, options: RequestInit = {}) {
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    throw new Error("Endereço editorial inválido.");
  }

  const headers = new Headers(options.headers);
  const method = (options.method ?? "GET").toUpperCase();

  if (method !== "GET" && method !== "HEAD") {
    const cookie = document.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith("atlas_admin_csrf="));
    if (cookie) {
      headers.set("X-CSRF-Token", cookie.slice("atlas_admin_csrf=".length));
    }
  }

  const response = await fetch(`/api/admin${path}`, {
    ...options,
    cache: "no-store",
    credentials: "same-origin",
    headers,
  });

  if (!response.ok) {
    const problem = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    const message = problem?.error?.message;
    throw new AdminError(
      response.status,
      typeof message === "string"
        ? message
        : "Não foi possível concluir a operação editorial.",
    );
  }

  return response;
}

export async function adminJson<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await adminFetch(path, options);
  return response.json();
}

export function jsonBody(method: string, value: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  };
}

export function fault(error: unknown) {
  return error instanceof Error ? error.message : "A comunicação com a API falhou.";
}
