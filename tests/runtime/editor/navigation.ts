import assert from "node:assert/strict";

import { origin } from "../../index";
import type { Service } from "../checks";
import { Document } from "../checks/document";

export async function directory(site: Service) {
  const cards: { href: string; title: string }[] = [];
  const menu = new HTMLRewriter()
    .on(".deskDirectory a", {
      element(link) {
        cards.push({ href: link.getAttribute("href") ?? "", title: "" });
      },
    })
    .on(".deskDirectory a strong", {
      text(chunk) {
        const card = cards.at(-1);
        assert.ok(card);
        card.title += chunk.text;
      },
    });
  const response = await site.fetch(origin + "/admin");
  assert.equal(response.status, 200);
  const overview = await menu.transform(response).text();
  assert.match(overview, /Alterar senha/);

  for (const [name, entry] of [
    ["Provas", "Prova de cartografia"],
    ["Questões", "Qual medida expressa distância?"],
  ] as const) {
    const card = cards.find(({ title }) => title === name);
    assert.ok(card, name);
    const page = await Document.open(site, card.href);
    assert.equal(page.heading, name);
    assert.ok(page.body.includes(entry));
    assert.doesNotMatch(page.body, /Alterar senha/);
    const data = await site.fetch(new URL(card.href + ".data", origin).href);
    assert.equal(data.status, 200);
    assert.doesNotMatch(data.headers.get("content-type") ?? "", /html/);
    assert.ok((await data.text()).includes(entry));
  }
}
