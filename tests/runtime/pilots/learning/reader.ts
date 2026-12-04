import assert from "node:assert/strict";
import { origin } from "../../../index";
import type { Service } from "../../checks";

const base = "/caderno/sem-rede/";

export async function readerFiles(site: Service) {
  const manifest = await site.fetch(`${origin + base}assets/shell.json`);
  assert.equal(manifest.status, 200);
  assert.match(manifest.headers.get("Content-Type") ?? "", /application\/json/);
  const { cache, bytes } = await manifest.json();
  assert.match(cache, /^atlas-leitor-/u);
  assert.ok(Number.isSafeInteger(bytes) && bytes > 0);

  const shell = await site.fetch(`${origin + base}leitor.html`);
  assert.equal(shell.status, 200);
  const urls: string[] = [];
  const html = await new HTMLRewriter()
    .on("script[src]", {
      element(el) {
        urls.push(el.getAttribute("src") ?? "");
      },
    })
    .on('link[rel="stylesheet"]', {
      element(el) {
        urls.push(el.getAttribute("href") ?? "");
      },
    })
    .transform(shell)
    .text();
  assert.match(html, /id="leitor"/u);
  assert.ok(urls.length >= 2);

  for (const path of ["/estudo-offline.js", ...urls]) {
    const link = new URL(path, origin + base);
    assert.equal(link.origin, origin);
    const asset = await site.fetch(link.href);
    assert.equal(asset.status, 200, path);
    assert.match(asset.headers.get("Content-Type") ?? "", /(?:javascript|css)/);
    assert.ok((await asset.arrayBuffer()).byteLength > 0, path);
  }
}
