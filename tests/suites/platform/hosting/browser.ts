import { fixture } from "./index";
import { fixtureReady } from "./local";

const server = await fixture(Number(Bun.env.PORT || 8791));
console.log(`${server.origin}\n${fixtureReady}`);

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => void server.close());
}
