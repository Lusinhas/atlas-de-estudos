import { apiFetch } from "@atlas/transport";

const temporaryStatuses = new Set([500, 502, 503, 504]);

export async function retrieve<T>(
  path: string,
  query?: URLSearchParams,
  request?: Pick<Request, "signal">,
): Promise<T> {
  const suffix = query?.toString();
  const url = `/api${path}${suffix ? `?${suffix}` : ""}`;
  const signal = request?.signal;

  try {
    return await read<T>(url, signal);
  } catch (error) {
    signal?.throwIfAborted();

    const temporary =
      error instanceof Response
        ? temporaryStatuses.has(error.status)
        : error instanceof TypeError;

    if (!temporary) {
      throw error;
    }
  }

  await retryDelay(signal);
  signal?.throwIfAborted();

  return read<T>(url, signal);
}

async function read<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await apiFetch(url, {
    signal,
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    if (response.status === 409) {
      const problem = (await response.json().catch(() => null)) as {
        error?: { code?: string };
      } | null;

      if (problem?.error?.code === "PENDING_TRANSCRIPTION") {
        throw Response.json({ code: problem.error.code }, { status: 409 });
      }
    }

    if (!response.bodyUsed) {
      void response.body?.cancel().catch(() => {});
    }

    const message =
      response.status === 404
        ? "Conteúdo não encontrado."
        : "O acervo não pôde ser carregado.";
    throw new Response(message, { status: response.status });
  }

  return (await response.json()) as T;
}

function retryDelay(signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", cancel);
      resolve();
    }, 150);

    function cancel() {
      clearTimeout(timer);
      reject(signal?.reason);
    }

    signal?.addEventListener("abort", cancel, { once: true });
  });
}

export function listing(
  request: Request,
  names: readonly string[],
  extra: Record<string, string> = {},
) {
  const original = new URL(request.url).searchParams;
  const selected = new URLSearchParams();

  for (const key of names) {
    for (const value of original.getAll(key)) {
      if (value.trim()) {
        selected.append(key, value.trim());
      }
    }
  }

  const page = Number(original.get("pagina") || 1);
  selected.set("pagina", String(Number.isSafeInteger(page) && page > 0 ? page : 1));
  selected.set("porPagina", "18");

  for (const [key, value] of Object.entries(extra)) {
    selected.set(key, value);
  }

  return selected;
}
