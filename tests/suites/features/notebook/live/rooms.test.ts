import { afterAll, beforeAll, expect, test } from "bun:test";
import { student } from "~/platform/accounts";
import { fixture } from "~/platform/hosting";
import { connect, type Peer, save, settle } from "./peers";

let site: Awaited<ReturnType<typeof fixture>>;
let ana = "";
let bia = "";
let caio = "";
let dani = "";

beforeAll(async () => {
  site = await fixture(0, false, false);
  ana = (await student(site, "ana")).cookie;
  bia = (await student(site, "bia")).cookie;
  caio = (await student(site, "caio")).cookie;
  dani = (await student(site, "dani")).cookie;
}, 120_000);

afterAll(() => site?.close());

test("avisa os outros aparelhos da mesma conta e mais ninguém", async () => {
  const [first, second, other] = await Promise.all([
    connect(site.origin, ana, "aba-1"),
    connect(site.origin, ana, "aba-2"),
    connect(site.origin, bia, "aba-3"),
  ]);
  const saved = await save(site.origin, ana, "aba-1", "nota");

  expect(saved.status).toBe(200);
  expect(await settle(() => second.messages.length > 0)).toBe(true);
  expect(second.messages).toEqual([
    { type: "changed", cursor: expect.any(String), origin: "aba-1" },
  ]);

  await Promise.all([answered(first), answered(other)]);
  expect(first.messages).toEqual([{ type: "pong" }]);
  expect(other.messages).toEqual([{ type: "pong" }]);

  for (const peer of [first, second, other]) {
    peer.socket.close();
  }
});

test("responde ao batimento sem acordar a sala", async () => {
  const peer = await connect(site.origin, bia, "aba-4");

  peer.socket.send(JSON.stringify({ type: "ping" }));

  expect(await settle(() => peer.messages.length > 0)).toBe(true);
  expect(peer.messages).toEqual([{ type: "pong" }]);
  peer.socket.close();
});

test("recusa conexões sem sessão, de outra origem ou acima do limite", async () => {
  await expect(connect(site.origin, "", "aba-5")).rejects.toThrow();
  await expect(
    connect(site.origin, caio, "aba-6", "https://elsewhere.example"),
  ).rejects.toThrow();

  const peers: Peer[] = [];

  for (let index = 0; index < 10; index++) {
    peers.push(await connect(site.origin, caio, `limite-${index}`));
  }

  await expect(connect(site.origin, caio, "limite-extra")).rejects.toThrow();

  for (const peer of peers) {
    peer.socket.close();
  }
});

test("encerra as conexões da sessão ao sair da conta", async () => {
  const peer = await connect(site.origin, dani, "aba-7");
  const left = await fetch(new URL("/api/student/logout", site.origin), {
    method: "POST",
    headers: { cookie: dani, origin: site.origin },
  });

  expect(left.status).toBe(200);
  expect(await settle(() => peer.closes.length > 0, 20_000)).toBe(true);
  expect(peer.closes).toEqual([4001]);
}, 30_000);

async function answered(peer: Peer) {
  peer.socket.send(JSON.stringify({ type: "ping" }));

  expect(
    await settle(() => peer.messages.some((message) => message.type === "pong")),
  ).toBe(true);
}
