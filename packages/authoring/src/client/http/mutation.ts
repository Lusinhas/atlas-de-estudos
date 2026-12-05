import { editorFetch } from "./access";
import { requireSuccess } from "./errors";

export async function mutateEditor(
  path: string,
  method: string,
  payload?: unknown,
  options: RequestInit = {},
) {
  const headers = new Headers(options.headers);
  let body: BodyInit | undefined;

  if (payload instanceof FormData) {
    headers.delete("Content-Type");
    body = payload;
  } else if (payload !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(payload);
  }

  const response = await editorFetch(path, {
    ...options,
    method,
    headers,
    body,
  });

  return requireSuccess(response);
}
