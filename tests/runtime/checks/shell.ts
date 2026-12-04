import assert from "node:assert/strict";
import { courseOutlineDtoSchema, searchResultDtoSchema } from "@atlas/core";
import { origin } from "../../index";
import { Document, type Service } from "./document";
import { legacy } from "./transition";

const tabs = ["/", "/aulas", "/questoes", "/redacoes", "/provas", "/treinos"];

export async function shell(site: Service) {
  const home = await Document.open(site, "/");
  assert.deepEqual(home.tabs, tabs);
  assert.ok(home.links.includes("/caderno"));
  assert.ok(home.links.includes("/sincronizar"));
  assert.ok(home.styles.length > 0, "A página inicial deve carregar uma folha CSS.");
  let css = "";

  for (const path of home.styles) {
    const response = await site.fetch(new URL(path, origin).href);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get("Content-Type") ?? "", /text\/css/);
    css += await response.text();
  }

  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /@font-face/);
  assert.ok(home.scripts.length > 0);

  for (const path of home.scripts) {
    const script = await site.fetch(new URL(path, origin).href);
    assert.equal(script.status, 200, path);
    assert.match(script.headers.get("content-type") ?? "", /javascript/);
    assert.ok((await script.text()).length > 0);
  }
}

export async function api(site: Service) {
  const health = await site.fetch(origin + "/api/saude");
  assert.equal(health.status, 200, "/api/saude");
  assert.equal((await health.json()).services.database, "up");

  const lessons = await site.fetch(origin + "/api/aulas");
  assert.equal(lessons.status, 200, "/api/aulas");
  const data = await lessons.json();
  assert.equal(data.total, 2);
  assert.deepEqual(data.items.map((item: { title: string }) => item.title).sort(), [
    "Curvas de nível",
    "Escala dos mapas",
  ]);

  const plan = await site.fetch(origin + "/api/cursos/territorio");
  assert.equal(plan.status, 200);
  const outline = courseOutlineDtoSchema.parse(await plan.json());
  assert.deepEqual(
    outline.stages.map((stage) => stage.title),
    ["Ler um mapa"],
  );
  assert.deepEqual(
    outline.stages[0]?.lessons.map((row) => row.slug),
    ["escala", "curvas-de-nivel"],
  );
  assert.equal(outline.complements.length, 0);
  await legacy(site);
  await searchCatalog(site);

  const attachment = await site.fetch(origin + "/api/acervo/midia/escala.svg");
  assert.equal(attachment.status, 200, "/api/acervo/midia/escala.svg");
  assert.match(attachment.headers.get("content-type") ?? "", /image\/svg\+xml/);
  assert.match(await attachment.text(), />1:1000</);

  const denied = await site.fetch(origin + "/api/admin/me");
  assert.equal(denied.status, 401);
  assert.match(denied.headers.get("cache-control") ?? "", /no-store/);
  await denied.body?.cancel();
}

async function searchCatalog(site: Service) {
  const search = async (term: string) => {
    const params = new URLSearchParams({ busca: term });
    const response = await site.fetch(`${origin}/api/busca?${params}`);
    assert.equal(response.status, 200);

    return searchResultDtoSchema.parse(await response.json());
  };

  const edition = await search("Unesp 2027");
  assert.equal(edition.intent, "questions");
  assert.deepEqual(
    edition.questions.map((item) => item.number),
    [1, 2, 3],
  );

  const topic = await search("mapas");
  assert.equal(topic.lessons[0]?.title, "Escala dos mapas");
  assert.equal(topic.essays[0]?.title, "Mapas da memória");
  assert.equal(topic.questions.length, 0);
}
