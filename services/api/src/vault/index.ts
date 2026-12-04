import { body, type Context, missing } from "../runtime";
import { create, devices, vaultId } from "./account";
import { pull, push } from "./records";

export async function vault(ctx: Context) {
  const [group, action, device] = ctx.path;
  const method = ctx.request.method;

  if (group === "sincronizacao" && ctx.path.length === 2) {
    if (action === "enviar" && method === "POST") {
      return push(ctx);
    }

    if (action === "receber" && ["GET", "POST"].includes(method)) {
      return pull(ctx);
    }

    return missing();
  }

  if (group === "cofres" && !action && method === "POST") {
    return create(ctx);
  }

  const match =
    (action === "meu" && !device && ["GET", "DELETE"].includes(method)) ||
    (action === "aparelhos" &&
      (device ? method === "DELETE" : ["GET", "POST"].includes(method))) ||
    (action === "autenticar" && !device && method === "POST");

  if (!match || ctx.path.length > 3) {
    missing();
  }

  const payload = method === "POST" ? await body(ctx.request) : undefined;
  const id = vaultId(payload?.cofreId ?? payload?.vaultId ?? ctx.query.get("cofreId"));

  return devices(ctx, id, payload);
}
