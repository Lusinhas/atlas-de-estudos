export interface Binding {
  fetch(url: string, options: RequestInit): Promise<Response>;
}

const apiOrigin = "https://atlas-vivo-api.internal";
const redirectStatuses = new Set([301, 302, 303, 307, 308]);

export async function fetchService(
  binding: Binding,
  path: string,
  options: RequestInit,
) {
  const url = `${apiOrigin}${path}`;
  const rejectRedirect = options.redirect === "error";

  const response = await binding.fetch(url, { ...options, redirect: "manual" });

  if (rejectRedirect && redirectStatuses.has(response.status)) {
    void response.body?.cancel().catch(() => {});
    throw new TypeError("A API retornou um redirecionamento.");
  }

  return response;
}
