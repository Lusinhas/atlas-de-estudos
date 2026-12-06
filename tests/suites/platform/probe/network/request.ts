export function request(
  address: string,
  path: "session" | "login" | "logout",
  signal: AbortSignal,
  session?: string,
  body?: object,
) {
  const headers = new Headers({ accept: "application/json" });
  if (session) {
    headers.set("cookie", session);
  }

  if (body) {
    headers.set("origin", address);
    headers.set("content-type", "application/json");
  }

  return fetch(new URL(`/api/student/${path}`, address), {
    method: body ? "POST" : "GET",
    body: body ? JSON.stringify(body) : undefined,
    headers,
    redirect: "manual",
    signal,
  });
}
