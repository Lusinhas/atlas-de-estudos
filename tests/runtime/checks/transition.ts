import assert from "node:assert/strict";

import { origin } from "../../index";
import type { Service } from "./document";

export async function transitions(site: Service) {
  const paths = [
    ["/provas.data?instituicoes=unesp", "Prova de cartografia"],
    ["/aulas/territorio/escala.data", "Escala dos mapas"],
    ["/aulas/territorio.data", "Ler um mapa"],
    ["/treinos/estrategias.data", "Ler o comando"],
    [
      "/questoes/14028d21-9d06-45ae-8711-70e37034b9c5.data",
      "Qual medida expressa distância?",
    ],
    ["/redacoes/modelos/atlas-afetivo.data", "Atlas afetivo"],
  ] as const;

  for (const [path, title] of paths) {
    const response = await site.fetch(origin + path);
    assert.equal(response.status, 200, path);
    assert.doesNotMatch(response.headers.get("content-type") ?? "", /html/);

    const stream = await response.text();
    assert.ok(stream.includes(title), path);
  }
}

export async function legacy(site: Service) {
  const original = "/aulas/estrategias-de-prova/ler-o-comando?modo=exercicios";
  const actual = await site.fetch(origin + original, { redirect: "manual" });
  assert.equal(actual.status, 308);
  const next = new URL(actual.headers.get("location") ?? "", origin);
  assert.equal(next.pathname, "/treinos/estrategias/ler-o-comando");
  assert.equal(next.search, "?modo=exercicios");
  await actual.body?.cancel();
}

export async function cache(site: Service) {
  for (const path of ["/aulas.data", "/questoes.data"]) {
    const url = origin + path;
    const response = await site.fetch(url);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("cache-control") ?? "", /private, max-age=15/);
    assert.match(response.headers.get("vary") ?? "", /cookie/i);
    await response.body?.cancel();

    for (const [name, value] of [
      ["Cookie", "test=1"],
      ["Authorization", "Bearer test"],
    ] as const) {
      const privatePage = await site.fetch(url, { headers: { [name]: value } });
      assert.match(privatePage.headers.get("cache-control") ?? "", /no-store/);
      await privatePage.body?.cancel();
    }

    const filtered = await site.fetch(`${url}?pagina=2`);
    assert.match(filtered.headers.get("cache-control") ?? "", /no-store/);
    await filtered.body?.cancel();
  }

  for (const path of ["/admin", "/caderno", "/caderno/revisao.data", "/sincronizar"]) {
    const response = await site.fetch(origin + path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get("referrer-policy"), "no-referrer", path);
    assert.match(response.headers.get("cache-control") ?? "", /no-store/, path);
    await response.body?.cancel();
  }
}
