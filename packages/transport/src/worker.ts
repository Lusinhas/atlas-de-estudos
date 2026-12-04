import { env } from "cloudflare:workers";

import { type Binding, fetchService } from "./service";

interface Bindings {
  API: Binding;
}

export function send(path: string, options: RequestInit): Promise<Response> {
  const { API } = env as Bindings;

  return fetchService(API, path, options);
}
