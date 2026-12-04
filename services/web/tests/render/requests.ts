import { spyOn } from "bun:test";

type Handler = (...args: Parameters<typeof globalThis.fetch>) => Promise<Response>;

export function intercept(handler: Handler) {
  const mock = Object.assign(handler, { preconnect: globalThis.fetch.preconnect });

  return spyOn(globalThis, "fetch").mockImplementation(mock);
}
