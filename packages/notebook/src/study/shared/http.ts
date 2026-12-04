import { apiErrorDtoSchema } from "@atlas/core";
import { apiFetch } from "@atlas/transport";

export class StudyFailure extends Error {
  constructor(
    readonly status: number,
    readonly code?: string,
  ) {
    super(
      code === "ASSESSMENT_CHANGED"
        ? "A aferição mudou. Reabra as questões."
        : "Não foi possível carregar o treino.",
    );
  }
}

export async function studyRequest(path: string, signal?: AbortSignal, body?: unknown) {
  const timeout = AbortSignal.timeout(20_000);
  const response = await apiFetch(`/api/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers:
      body === undefined
        ? { Accept: "application/json" }
        : { Accept: "application/json", "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "error",
    cache: "no-store",
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });

  if (!response.ok) {
    throw await failure(response);
  }

  return response.json() as Promise<unknown>;
}

async function failure(response: Response) {
  const type = response.headers
    .get("content-type")
    ?.split(";")[0]
    ?.trim()
    .toLowerCase();

  if (type !== "application/json") {
    return new StudyFailure(response.status);
  }

  const raw: unknown = await response.json().catch(() => null);
  const result = apiErrorDtoSchema.safeParse(raw);

  return new StudyFailure(
    response.status,
    result.success ? result.data.error.code : undefined,
  );
}
