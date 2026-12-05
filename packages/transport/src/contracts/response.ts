const publication = /^\/api\/(?:questoes|redacoes)\//u;

export async function catalogResponse(path: string, response: Response) {
  if (response.status !== 409 || !publication.test(path)) {
    return response;
  }

  const contentType = response.headers.get("Content-Type")?.split(";")[0]?.trim();

  if (contentType?.toLowerCase() !== "application/json") {
    return response;
  }

  const data: unknown = await response
    .clone()
    .json()
    .catch(() => null);

  if (!pending(data)) {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.delete("Content-Encoding");
  headers.delete("Content-Length");
  void response.body?.cancel().catch(() => {});

  return Response.json(
    {
      ...data,
      error: { ...data.error, code: "PENDING_TRANSCRIPTION" },
    },
    { status: response.status, statusText: response.statusText, headers },
  );
}

function pending(value: unknown): value is { error: { code: string } } {
  if (typeof value !== "object" || value === null || !("error" in value)) {
    return false;
  }

  const { error } = value;

  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "TRANSCRIPTION_PENDING"
  );
}
