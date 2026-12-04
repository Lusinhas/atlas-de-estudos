export class EditorError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "EditorError";
  }
}

export async function requireSuccess(response: Response) {
  if (response.ok) {
    return response;
  }

  const payload: unknown = await response.json().catch(() => null);
  const message = errorMessage(payload);

  throw new EditorError(
    response.status,
    message ?? "Não foi possível concluir a operação.",
  );
}

function errorMessage(payload: unknown) {
  if (!payload || typeof payload !== "object" || !("error" in payload)) {
    return undefined;
  }

  const { error } = payload;

  if (!error || typeof error !== "object" || !("message" in error)) {
    return undefined;
  }

  return typeof error.message === "string" ? error.message : undefined;
}
