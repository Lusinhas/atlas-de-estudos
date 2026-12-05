import { editorFetch, editorRequest } from "@atlas/authoring";
import { createContext, type RouterContextProvider } from "react-router";

type Session = { admin: { username: string } } | null;

const identity = createContext<Promise<Session> | null>(null);

export function hasSession(request: Request) {
  return /(?:^|;\s*)atlas_admin_session=[^;\s]+/u.test(
    request.headers.get("Cookie") ?? "",
  );
}

export function editorSession(
  request: Request,
  context?: Readonly<RouterContextProvider>,
) {
  if (!hasSession(request)) {
    return Promise.resolve(null);
  }

  const existing = context?.get?.(identity);

  if (existing) {
    return existing;
  }

  const pending = load(request);
  context?.set?.(identity, pending);

  return pending;
}

async function load(request: Request): Promise<Session> {
  const response = await editorFetch("/me", {
    ...editorRequest(request),
    signal: request.signal,
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Response("Não foi possível verificar a sessão editorial.", {
      status: response.status,
    });
  }

  return (await response.json()) as Session;
}
