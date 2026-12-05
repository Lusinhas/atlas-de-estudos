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
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error?.message || "Não foi possível concluir esta ação.");
  }

  return result;
}
