import { fixture } from "../../support";

const server = await fixture(Number(Bun.env.PORT || 8791));
console.log(server.origin);

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => void server.close());
}
