import { adminAuditListDtoSchema } from "@atlas/core";

import { type Client, confirm } from "../fixtures";

const lookup = (client: Client, text = "", page = 1, pageSize = 24) => {
  const query = new URLSearchParams({
    busca: text,
    pagina: String(page),
    porPagina: String(pageSize),
  });

  return client.read(adminAuditListDtoSchema, `admin/audit?${query}`);
};

export async function audit(client: Client) {
  await add(client, "import", "package", "atlas:questoes-31", "2026-05-03");
  await add(client, "import", "package", "atlas:aulas-12", "2026-05-02");
  await add(client, "create", "package", "outro", "2026-05-01");
  await add(client, "legacy_event", "custom-table", "histórico", "2026-05-04");

  const first = await lookup(client, "Importação pacote", 1, 1);
  const second = await lookup(client, "pacote IMPORTACAO", 2, 1);
  const record = first.items[0];

  confirm(first.total === 2 && second.total === 2, "Contagem para a mesma seleção");
  confirm(record?.resourceId === "atlas:questoes-31", "Primeira página localizada");
  confirm(second.items[0]?.resourceId === "atlas:aulas-12", "Segunda página");
  confirm(record.action === "import" && record.resourceType === "package", "Códigos");
  confirm(record.actionLabel === "Importação", "Nome português da ação");
  confirm(record.resourceLabel === "Pacote de acervo", "Nome português do recurso");

  await combinations(client, record.id);
  await legacy(client);
}

async function combinations(client: Client, id: string) {
  const numeric = await lookup(client, "importação pacote atlas:questoes-31");
  const technical = await lookup(client, "import package");
  const resource = await lookup(client, "Pacote de acervo");
  const absent = await lookup(client, "Importação Verificação");

  confirm(numeric.items[0]?.id === id && numeric.total === 1, "Rótulos com ID");
  confirm(technical.total === 2, "Códigos originais de ação e recurso");
  confirm(resource.total === 3, "Recurso de várias ações");
  confirm(absent.total === 0 && !absent.items.length, "Sem correspondência");
}

async function legacy(client: Client) {
  const all = await lookup(client);
  const old = all.items.find((item) => item.action === "legacy_event");
  const byName = await lookup(client, "Legacy event");
  const byCode = await lookup(client, "legacy_event");

  confirm(old?.actionLabel === "Legacy event", "Nome de ação anterior sem mapeamento");
  confirm(old.resourceLabel === "Custom table", "Nome de recurso anterior");
  confirm(byName.items[0]?.id === old.id, "Busca pelo nome legível anterior");
  confirm(byCode.items[0]?.id === old.id, "Busca pelo código anterior");
}

async function add(
  client: Client,
  action: string,
  resource: string,
  id: string,
  date: string,
) {
  await client.env.DB.prepare(
    `INSERT INTO admin_audit_log(id,action,resource_type,resource_id,metadata,created_at)
     VALUES(?,?,?,?,'{}',?)`,
  )
    .bind(crypto.randomUUID(), action, resource, id, `${date}T09:00:00.000Z`)
    .run();
}
