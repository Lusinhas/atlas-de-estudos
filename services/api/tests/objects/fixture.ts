import { adminImportReportDtoSchema } from "@atlas/core";
import { Client, confirm } from "../fixtures";
import { assetResponse } from "../fixtures/schemas";
import { planSchema } from "../volumes/parts";

export const key = "media/edicao.pdf";
const content = "%PDF-1.7\nmaterial";

export function write(client: Client, storageKey = key, bytes = content) {
  const form = new FormData();
  form.set("file", new Blob([bytes], { type: "application/pdf" }), "edicao.pdf");
  form.set("key", storageKey);

  return client.read(assetResponse, "admin/assets", "POST", form, 201);
}

export async function writeLegacy(client: Client, storageKey = key) {
  const id = crypto.randomUUID();
  await client.env.R2.put(storageKey, content);
  await client.env.DB.prepare(`INSERT INTO assets (id,key,bucket,mime,bytes,created_at)
    VALUES(?,?,'atlas-assets','application/pdf',?,'2026-01-01T00:00:00Z')`)
    .bind(id, storageKey, content.length)
    .run();

  return client.read(assetResponse, `admin/assets/${id}`);
}

export async function archive(client: Client, legacy = false) {
  if (legacy) {
    return (await client.call("admin/export?types=assets")).blob();
  }

  const plan = await client.read(planSchema, "admin/export/plan?types=assets");
  const part = plan.parts[0];
  confirm(part, "Volume de mídia");

  return (await client.call(part.url.slice(5))).blob();
}

export function apply(client: Client, blob: Blob, expected = 200) {
  const data = new FormData();
  data.set("file", blob, "parte.tar.gz");

  if (expected !== 200) {
    return client.json("admin/import", "POST", data, expected);
  }

  return client.read(adminImportReportDtoSchema, "admin/import", "POST", data);
}

export function pause(client: Client, action: "get" | "delete" | "put") {
  const entered = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  const bucket = new Proxy(client.env.R2, {
    get(target, key) {
      const method = Reflect.get(target, key);

      if (key !== action) {
        return typeof method === "function" ? method.bind(target) : method;
      }

      return async (...args: unknown[]) => {
        const result =
          action === "delete" ? undefined : await Reflect.apply(method, target, args);
        entered.resolve();
        await release.promise;

        return action === "delete" ? Reflect.apply(method, target, args) : result;
      };
    },
  });
  const route = new Client({ ...client.env, R2: bucket });
  route.headers = new Headers(client.headers);

  return { route, entered: entered.promise, release: () => release.resolve() };
}
