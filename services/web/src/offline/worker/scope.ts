interface Lifetime {
  waitUntil(task: Promise<unknown>): void;
}

interface RequestEvent extends Lifetime {
  request: Request;
  respondWith(response: Promise<Response>): void;
}

export interface ReaderScope {
  location: { origin: string };
  clients: { claim(): Promise<void> };
  skipWaiting(): Promise<void>;
  addEventListener(
    type: "install" | "activate",
    listener: (event: Lifetime) => void,
  ): void;
  addEventListener(type: "fetch", listener: (event: RequestEvent) => void): void;
}
