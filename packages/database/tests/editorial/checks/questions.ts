import assert from "node:assert/strict";
import { EditorialInputError, editorialImport } from "../../../src";
import { instrument, study } from "../examples";

export async function checkQuestionLinks(db: D1Database) {
  const document = JSON.parse(study.document);
  const read = db
    .prepare("SELECT document FROM lesson_studies WHERE source_key=?")
    .bind(study.sourceKey);

  for (const update of invalidLinks()) {
    const changed = JSON.stringify({ ...document, ...update });

    await assert.rejects(
      editorialImport(db, "lesson_studies", [{ ...study, document: changed }]),
      EditorialInputError,
    );
    assert.equal(await read.first("document"), study.document);
  }
}

function* invalidLinks() {
  yield {
    adaptations: [
      {
        sourceId: "missing",
        sourceKey: "missing",
        focus: "Duplicação do período.",
        prompt: "Como varia o período?",
        method: "Compare as frequências.",
        steps: [],
        answer: "Dobra.",
      },
    ],
  };

  for (const sourceKey of ["missing", "mirror", "letter"]) {
    yield { bankExamples: [{ sourceKey, focus: "Compare os registros." }] };
  }

  for (const sourceKey of ["missing", "mirror", "letter", "lamp", "lens", "ray"]) {
    yield { assessment: [{ sourceKey }, ...instrument.slice(1)] };
  }
}
