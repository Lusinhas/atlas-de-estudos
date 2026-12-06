import { resolve } from "node:path";
import { root } from "../workers";

export function location() {
  const state = resolve(root, Bun.env.STATE || ".atlas/state");
  const port = Number(Bun.env.PORT ?? 8787);

  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error("PORT deve ser um inteiro de 0 a 65535.");
  }

  return { state, port };
}
