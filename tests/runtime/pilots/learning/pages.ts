import assert from "node:assert/strict";
import { origin } from "../../../index";
import type { Service } from "../../checks";
import { Document } from "../../checks/document";

export async function pages(site: Service, writing: string[]) {
  const resources = await site.fetch(`${origin}/api/redacoes?instituicoes=ita`);
  assert.equal(resources.status, 200);
  const { total, items } = await resources.json();
  assert.equal(total, 2);
  assert.deepEqual(
    new Set(items.map((item: { id: string }) => item.id)),
    new Set(writing),
  );

  const routes = [
    ["/caderno/sem-rede", "Baixar um conjunto"],
    ["/caderno/revisao", "Praticar o que está na hora"],
    [
      "/aulas/matematica/exponenciais-juros-e-meia-vida",
      "Antes de estudar juros compostos",
    ],
    [
      "/aulas/fisica/corrente-circuitos-e-consumo-de-energia",
      "Registrar previsão e testar",
    ],
    ...writing.map((id) => [`/redacoes/${id}`, "Oficina de reescrita"]),
  ] as [string, string][];

  for (const [path, label] of routes) {
    const doc = await Document.open(site, path);
    assert.ok(doc.body.includes(label), path);

    if (path.startsWith("/aulas/")) {
      assert.ok(doc.body.includes("Consultando o estado desta disciplina"), path);
    }
  }
}
