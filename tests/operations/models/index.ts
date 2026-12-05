import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Deployment } from "../fixtures";
import { isolatedCatalog } from "../history/catalog";

export function modelEdition(job: Deployment) {
  const cwd = isolatedCatalog(job);
  const edit = {
    sourceKey: "modelo-atlas",
    before: snapshot("Introdução original.", "Nota de revisão."),
    after: snapshot("Introdução revisada.", "Nota atualizada."),
  };
  const path = join(cwd, "services/api/data/models/modelo.json");

  writeFileSync(path, JSON.stringify([edit]));

  return { edit, statements: job.editionSql(cwd) };
}

function snapshot(text: string, comment: string) {
  return {
    content: [{ type: "paragraph", text, role: "body" }],
    comments: [{ texto: comment }],
  };
}
