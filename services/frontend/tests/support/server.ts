import { spyOn } from "bun:test";

type Page = {
  records: unknown[];
  nextCursor: string | null;
  hasMore: boolean;
};

type Sent = { id: string; payload: unknown; deleted: boolean };

const gone = {
  error: {
    code: "CURSOR_EXPIRED",
    message: "Este aparelho ficou muito tempo sem sincronizar.",
  },
};

export class NotebookServer {
  pushed: Sent[] = [];
  pulls: string[] = [];
  erased = 0;
  expired = "";
  pulling: Promise<void>;
  private started: () => void = () => undefined;
  private held?: (page: Page) => void;
  private page?: Page;

  constructor() {
    this.pulling = new Promise((resolve) => {
      this.started = resolve;
    });
  }

  handle = async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    const cursor = new URL(String(input), "http://atlas").searchParams.get("cursor");

    if (method === "DELETE") {
      this.erased += 1;
      return Response.json({ ok: true });
    }

    if (method === "POST") {
      return Response.json(this.receive(String(init?.body)));
    }

    this.pulls.push(cursor ?? "");

    if (cursor && cursor === this.expired) {
      return Response.json(gone, { status: 409 });
    }

    return Response.json(await this.next());
  };

  listen() {
    return spyOn(globalThis, "fetch").mockImplementation(
      this.handle as unknown as typeof fetch,
    );
  }

  hold() {
    this.page = undefined;
  }

  release(page: Page) {
    this.held?.(page);
  }

  reply(page: Page) {
    this.page = page;
  }

  private receive(body: string) {
    const { records } = JSON.parse(body) as { records: Sent[] };
    const applied = records.map((record) => ({ id: record.id, version: 1 }));

    this.pushed.push(...records);

    return { applied, conflicts: [] };
  }

  private next() {
    if (this.page) {
      return this.page;
    }

    this.started();

    return new Promise<Page>((resolve) => {
      this.held = resolve;
    });
  }
}

export function notes(version: number, deleted: boolean): Page {
  const records = Array.from({ length: 5 }, (_, index) => ({
    id: `note:n${index}`,
    collection: "note",
    payload: deleted ? null : { value: { body: `Nota ${index}` }, deviceId: "outro" },
    version,
    updatedAt: "2026-12-08T10:00:00.000Z",
    deleted,
  }));

  return { records, nextCursor: String(version * 5), hasMore: false };
}
