export type Send = (path: string, options: RequestInit) => Promise<Response>;

export interface Binding {
  fetch: Send;
}

const origin = "https://atlas-vivo-api.internal";
const redirects = new Set([301, 302, 303, 307, 308]);

export async function fetchService(
  binding: Binding,
  path: string,
  options: RequestInit,
) {
  const response = await binding.fetch(origin + path, {
    ...options,
    redirect: "manual",
  });

  if (options.redirect === "error" && redirects.has(response.status)) {
    void response.body?.cancel().catch(() => {});
    throw new TypeError("A API retornou um redirecionamento.");
  }

  return response;
}
