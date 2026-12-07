import { createHash, randomBytes } from "node:crypto";

import type { Miniflare } from "miniflare";

export interface Peer {
  socket: WebSocket;
  messages: Record<string, unknown>[];
  closes: number[];
}

export async function account(host: Miniflare, name: string) {
  const db = await host.getD1Database("DB", "atlas-backend");
  const token = randomBytes(32).toString("hex");
  const digest = createHash("sha256").update(token).digest("hex");

  await db.batch([
    db
      .prepare(`INSERT INTO student_users(id,email,password_hash,email_verified)
        VALUES(?,?,?,1)`)
      .bind(name, `${name}@example.invalid`, "x"),
    db
      .prepare(`INSERT INTO student_sessions(token_hash,student_id,level,expires_at)
        VALUES(?,?,'full',unixepoch()+600)`)
      .bind(digest, name),
  ]);

  return `atlas_student_session=${token}`;
}

type Opening = new (url: URL, options: Bun.WebSocketOptions) => WebSocket;

const BunSocket = WebSocket as unknown as Opening;

export function connect(origin: string, cookie: string, client: string, from = origin) {
  const url = new URL(`/api/notebook/live?client=${client}`, origin);
  url.protocol = "ws:";

  const socket = new BunSocket(url, { headers: { cookie, origin: from } });
  const peer: Peer = { socket, messages: [], closes: [] };

  socket.addEventListener("message", (event) => {
    peer.messages.push(JSON.parse(String(event.data)));
  });
  socket.addEventListener("close", (event) => peer.closes.push(event.code));

  return new Promise<Peer>((resolve, reject) => {
    socket.addEventListener("open", () => resolve(peer));
    socket.addEventListener("error", () => reject(new Error("conexão recusada")));
  });
}

export async function settle(check: () => boolean, timeout = 3_000) {
  const limit = Date.now() + timeout;

  while (!check() && Date.now() < limit) {
    await Bun.sleep(50);
  }

  return check();
}

export function save(origin: string, cookie: string, client: string, id: string) {
  return fetch(new URL(`/api/notebook/changes?client=${client}`, origin), {
    method: "POST",
    headers: { cookie, origin, "content-type": "application/json" },
    body: JSON.stringify({
      records: [{ id, collection: "note", payload: { text: id } }],
    }),
  });
}
