import { z } from "zod";
import { type Client, confirm } from "../fixtures";
import { login } from "../fixtures/credentials";

import { links } from "./links";
import { taxonomy } from "./taxonomy";
import { filters, restore } from "./transfer";
import { updates } from "./updates";

const route = "admin/institutions";
const data = {
  slug: "ita",
  name: "Instituto Tecnológico de Aeronáutica",
  shortName: "ITA",
};
const institutionSchema = z.object({
  institution: z.object({
    id: z.uuid(),
    slug: z.string(),
    shortName: z.string(),
    name: z.string(),
  }),
});

export async function registration(client: Client) {
  await client.json(route, "GET", undefined, 401);
  await login(client);

  const creates = await Promise.all([
    client.call(route, "POST", data),
    client.call(route, "POST", data),
  ]);
  confirm(
    creates
      .map((r) => r.status)
      .sort()
      .join(",") === "200,201",
    "Cadastro concorrente idempotente",
  );
  const first = institutionSchema.parse(await creates[0]?.json()).institution;
  const second = institutionSchema.parse(await creates[1]?.json()).institution;
  confirm(first.id === second.id, "Identidade única");
  await client.json(route, "POST", { ...data, name: "Nome diferente" }, 409);
  await client.json(route, "POST", { ...data, slug: "outro", shortName: "ita" }, 409);
  await client.json(route, "POST", { ...data, slug: "sem/espaço" }, 400);
  const logs = await client.env.DB.prepare(
    "SELECT count(*) AS n FROM admin_audit_log WHERE resource_type='institutions' AND resource_id=? AND action='create'",
  )
    .bind(first.id)
    .first<number>("n");
  confirm(logs === 1, "Uma criação na auditoria");
  const records = await links(client, first.id);
  const restored = await restore(client);
  await updates(client, first.id, restored, records);
  await filters(client);
  await taxonomy(client);
}
