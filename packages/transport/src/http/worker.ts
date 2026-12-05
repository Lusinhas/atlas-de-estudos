import { env } from "cloudflare:workers";
import { type Binding, fetchService } from "./service";

export function send(path: string, options: RequestInit): Promise<Response> {
  const { API } = env as { API: Binding };

  return fetchService(API, path, options);
}
