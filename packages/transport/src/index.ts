import { send } from "#runtime";
import { apiPath, catalogResponse } from "./contracts";
import { type Binding, fetchService, type Send } from "./http";

export { apiPath } from "./contracts";
export type { Binding } from "./http";

export function apiFetch(path: string, options: RequestInit = {}) {
  return request(send, path, options);
}

export function boundApiFetch(
  binding: Binding,
  path: string,
  options: RequestInit = {},
) {
  return request((target, init) => fetchService(binding, target, init), path, options);
}

async function request(deliver: Send, path: string, options: RequestInit) {
  const target = apiPath(path);
  options.signal?.throwIfAborted();

  return catalogResponse(path, await deliver(target, options));
}
