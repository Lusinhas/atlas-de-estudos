import { type Context, json } from "../../runtime";
import { device } from "./access";
import { AuthorizedVault } from "./devices";

export { vaultId } from "./access";
export { create } from "./create";

export async function devices(
  ctx: Context,
  id: string,
  payload?: Record<string, unknown>,
) {
  const vault = await AuthorizedVault.open(ctx, id, payload);

  if (ctx.request.method === "POST" && ctx.path[1] === "aparelhos") {
    const entry = device(payload?.aparelho ?? payload?.device);

    return json(await vault.register(entry));
  }

  if (ctx.request.method === "DELETE") {
    const target = ctx.path[2];

    return json(target ? await vault.removeDevice(target) : await vault.remove());
  }

  return json(await vault.status());
}
