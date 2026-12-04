import assert from "node:assert/strict";

import { origin } from "../../index";
import type { Service } from "../checks";
import { archive } from "./archive";
import { directory } from "./navigation";
import { type Database, session } from "./session";

export type { Database } from "./session";

export async function editorial(site: Service, db: Database) {
  const editor = await session(db, site);

  try {
    await directory(editor.authenticated);
    const response = await editor.authenticated.fetch(origin + "/admin/importar");
    assert.match(response.headers.get("cache-control") ?? "", /no-store/);
    const revision = await response.text();
    const checked = await new HTMLRewriter()
      .on("form a[download]", {
        element() {
          assert.fail("A exportação aparece dentro do formulário de importação.");
        },
      })
      .transform(new Response(revision))
      .text();
    assert.match(checked, /class="archiveExport"/);
    assert.match(checked, /type="file"/);
    await archive(site, editor.authenticated);
  } finally {
    await editor.close();
  }
}
