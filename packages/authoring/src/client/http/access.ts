import { apiFetch } from "@atlas/transport";
import { sessionHeaders } from "../session";
import { adminPath } from "./path";

export async function editorFetch(path: string, options: RequestInit = {}) {
  const endpoint = adminPath(path);
  const headers = sessionHeaders(options);

  return apiFetch(endpoint, {
    credentials: "same-origin",
    ...options,
    headers,
  });
}
