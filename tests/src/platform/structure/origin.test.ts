import { expect, test } from "bun:test";
import { localOrigin } from "~/platform/hosting/local";

test("aceita apenas origens locais para as suítes que alteram dados", () => {
  for (const host of ["localhost", "127.0.0.1", "127.0.0.2", "[::1]"]) {
    expect(localOrigin(`http://${host}:8787/`)).toBe(`http://${host}:8787`);
  }

  for (const address of [
    "https://atlas.lucinhas.workers.dev",
    "https://127.example.org",
    "https://localhost.example.org",
    "https://localhost/pratica",
    "https://localhost/?controle=1",
  ]) {
    expect(() => localOrigin(address)).toThrow("loopback");
  }
});
