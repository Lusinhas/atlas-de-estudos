import { provision } from "./account.ts";

const state = process.argv[2];
if (!state) {
  throw new Error("Informe o diretório do D1 local.");
}
await provision(state);
