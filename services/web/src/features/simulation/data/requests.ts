import type { Catalog, Options, Paper, Question, Reference, Score } from "./model";

class RequestFailed extends Error {
  constructor(readonly status: number) {
    super("Não foi possível consultar o simulado.");
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, { cache: "no-store", ...options });

  if (!response.ok) {
    throw new RequestFailed(response.status);
  }

  return response.json() as Promise<T>;
}

export function catalog(signal: AbortSignal) {
  return request<Catalog>("/api/catalog", { signal });
}

export async function draw(options: Options, signal: AbortSignal) {
  const query = new URLSearchParams({
    institution: options.board,
    subject: options.subject,
    count: String(options.count),
  });
  const { items } = await request<{ items: Reference[] }>(`/api/simulations?${query}`, {
    signal,
  });

  return items;
}

export async function readQuestion(id: string, signal: AbortSignal) {
  try {
    return await request<Question>(`/api/simulations/${encodeURIComponent(id)}`, {
      signal,
    });
  } catch (error) {
    if (error instanceof RequestFailed && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export function grade(paper: Paper, signal: AbortSignal) {
  const answers = paper.items.map(({ id, revision }) => ({
    id,
    revision,
    choice: paper.choices[id] ?? null,
  }));

  return request<Score>("/api/simulations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answers }),
    signal,
  });
}
