import { reconcileMedia } from "../../src/admin/objects";
import { Client, confirm } from "../fixtures";
import { write, writeLegacy } from "../objects/fixture";
import { mediaBatch } from "./restore";

export async function deletionRecovery(client: Client) {
  const { asset } = await write(client, "media/delete-private.pdf");
  const path = `admin/assets/${asset.id}`;
  const { DB, R2 } = client.env;
  const stored = await DB.prepare("SELECT object_key FROM assets WHERE id=?")
    .bind(asset.id)
    .first<string>("object_key");
  confirm(stored, "A mídia nova usa uma localização privada");

  await checkAuditRollback(client, asset.id, asset.url.slice(5));
  await unreliable(client).json(path, "DELETE");
  await client.json(asset.url.slice(5), "GET", undefined, 404);
  confirm(await R2.head(stored), "A exclusão física interrompida fica registrada");
  await reconcileMedia(client.env);
  confirm(!(await R2.head(stored)), "A manutenção apaga a mídia aposentada");
  await client.json(path, "DELETE");

  const audit = await DB.prepare(`SELECT count(*) AS total FROM admin_audit_log
    WHERE resource_id=? AND action='delete'`)
    .bind(asset.id)
    .first<number>("total");
  confirm(audit === 1, "Uma exclusão lógica e uma entrada de auditoria");
  await canonical(client);
}

async function checkAuditRollback(client: Client, id: string, read: string) {
  const db = client.env.DB;
  await db
    .prepare(`CREATE TRIGGER failed_media_audit BEFORE INSERT ON admin_audit_log
    WHEN NEW.resource_type='assets' AND NEW.action='delete'
    BEGIN SELECT RAISE(ABORT,'falha de auditoria simulada'); END`)
    .run();

  try {
    await client.json(`admin/assets/${id}`, "DELETE", undefined, 500);
    confirm(
      (await client.call(read, "HEAD")).ok,
      "Falha de auditoria reverte o DELETE",
    );
  } finally {
    await db.prepare("DROP TRIGGER failed_media_audit").run();
  }
}

async function canonical(client: Client) {
  const key = "media/delete-legacy.pdf";
  const { asset } = await writeLegacy(client, key);
  await unreliable(client).json(`admin/assets/${asset.id}`, "DELETE");
  await reconcileMedia(client.env);
  const fence = await client.env.DB.prepare(`SELECT retired,cleanup_uncertain
    FROM asset_generations WHERE asset_id=?`)
    .bind(asset.id)
    .first();

  confirm(
    fence?.retired === key && fence.cleanup_uncertain === 1,
    "Reserva canônica incerta mantida",
  );
  confirm(!(await client.env.R2.head(key)), "Objeto legado removido");
  await reconcileMedia(unreliable(client).env);

  await client.json(
    "admin/import",
    "POST",
    await mediaBatch([key], "nova versão", true, asset.id),
  );
  const read = await client.call(asset.url.slice(5));
  confirm(
    (await read.text()).includes("nova versão"),
    "A reserva não bloqueia a via privada",
  );
  await client.json(`admin/assets/${asset.id}`, "DELETE");
  await client.json(asset.url.slice(5), "GET", undefined, 404);
}

function unreliable(client: Client) {
  const bucket = new Proxy(client.env.R2, {
    get(target, key) {
      if (key === "delete") {
        return async () => {
          throw new Error("Resultado da exclusão física desconhecido.");
        };
      }

      const value = Reflect.get(target, key);

      return typeof value === "function" ? value.bind(target) : value;
    },
  });
  const route = new Client({ ...client.env, R2: bucket });
  route.headers = new Headers(client.headers);

  return route;
}
