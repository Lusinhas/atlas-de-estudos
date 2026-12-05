import { reconcileMedia } from "../../src/admin/objects";
import { Client, confirm } from "../fixtures";
import { pause } from "../objects/fixture";
import { mediaBatch } from "./restore";

export async function interruptedMedia(client: Client) {
  await interrupted(client, false);
  await interrupted(client, true);
  await concurrentId(client);
}

async function interrupted(client: Client, volume: boolean) {
  const prefix = volume ? "parte" : "pacote";
  const keys = [`media/${prefix}-uma.pdf`, `media/${prefix}-duas.pdf`];
  const { DB, R2 } = client.env;
  const data = await mediaBatch(keys, "rascunho", volume);
  const route = volume ? lateFailure(client) : client;

  if (!volume) {
    await DB.prepare(`CREATE TRIGGER media_failure BEFORE INSERT ON assets
      WHEN NEW.key='media/pacote-duas.pdf'
      BEGIN SELECT RAISE(ABORT,'constraint failed'); END`).run();
  }

  await route.json("admin/import", "POST", data, volume ? 500 : 409);
  await DB.prepare("DROP TRIGGER IF EXISTS media_failure").run();
  const { results } = await DB.prepare(`SELECT location,abandoned FROM asset_uploads
    WHERE key IN (SELECT value FROM json_each(?)) ORDER BY key`)
    .bind(JSON.stringify(keys))
    .all<{ location: string; abandoned: number }>();

  confirm(results.length === 2, "As duas intenções sobrevivem à falha");
  confirm(
    results.filter(({ abandoned }) => abandoned === 1).length === Number(volume),
    "Só o PUT de resultado incerto exige manter a reserva",
  );
  await client.json(
    "admin/import",
    "POST",
    await mediaBatch(keys, "corrigido", volume),
  );
  await reconcileMedia(client.env);

  for (const { location } of results) {
    confirm(!(await R2.head(location)), "Os bytes órfãos são removidos");
  }

  for (const key of keys) {
    const response = await client.call(`acervo/midia/${key.slice(6)}`);
    confirm(
      response.ok && (await response.text()).includes("corrigido"),
      "Mídia corrigida",
    );
  }
}

function lateFailure(client: Client) {
  let writes = 0;
  const bucket = new Proxy(client.env.R2, {
    get(target, key) {
      if (key === "put") {
        return async (...args: Parameters<R2Bucket["put"]>) => {
          const written = await Reflect.apply(target.put, target, args);

          if (++writes === 2) {
            throw new Error("Falha simulada após gravar a mídia.");
          }

          return written;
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

async function concurrentId(client: Client) {
  const id = crypto.randomUUID();
  const old = ["media/disputa-anterior.pdf"];
  const winner = ["media/disputa-vencedora.pdf"];
  const pending = pause(client, "put");
  const earlier = pending.route.json(
    "admin/import",
    "POST",
    await mediaBatch(old, "anterior", true, id),
    409,
  );
  await pending.entered;

  try {
    await client.json(
      "admin/import",
      "POST",
      await mediaBatch(winner, "nova", true, id),
    );
  } finally {
    pending.release();
  }

  await earlier;
  await reconcileMedia(client.env);
  confirm(
    (await client.call("acervo/midia/disputa-vencedora.pdf")).ok,
    "D1 mantém o objeto vencedor",
  );
  await client.json("acervo/midia/disputa-anterior.pdf", "GET", undefined, 404);
}
