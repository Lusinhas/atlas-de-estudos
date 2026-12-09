import { WorkerRuntime } from "~/application/worker";

export const origin = "https://atlas.test";
export const stored = {
  name: "Cursinho Popular",
  shortName: "Cursinho",
  icon: null,
  version: "3",
};

export class Edge {
  readonly entries = new Map<string, Response>();

  async match(key: string) {
    return this.entries.get(key)?.clone();
  }

  async put(key: string, response: Response) {
    this.entries.set(key, response);
  }

  async delete(key: string) {
    return this.entries.delete(key);
  }
}

export function backend(reply: () => Response | Promise<Response>) {
  const requests: Request[] = [];
  const API = {
    async fetch(request: Request) {
      requests.push(request);

      return reply();
    },
  };

  return { requests, runtime: new WorkerRuntime({ API, ASSETS: API }) };
}

export function edgeCache(edge?: Edge) {
  return () => edge as unknown as Cache | undefined;
}
