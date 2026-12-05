import { afterEach, spyOn } from "bun:test";

type Handler = (request: Request) => unknown | Promise<unknown>;
const restore: Array<() => void> = [];

export function intercept(handler: Handler) {
  const reply = async (...[input, init]: Parameters<typeof fetch>) => {
    const url = new URL(String(input), "https://atlas.test");
    const request = new Request(url, init);
    const result = await handler(request);

    return result instanceof Response ? result : Response.json(result);
  };
  const replacement = Object.assign(reply, { preconnect: fetch.preconnect });
  const mock = spyOn(globalThis, "fetch").mockImplementation(replacement);

  restore.push(() => mock.mockRestore());
}

afterEach(() => {
  for (const cleanup of restore.splice(0)) {
    cleanup();
  }
});
