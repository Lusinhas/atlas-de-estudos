export function send(path: string, options: RequestInit): Promise<Response> {
  return globalThis.fetch(path, { ...options, mode: "same-origin" });
}
