import { expect, test } from "bun:test";

import { type Entry, EntryCard } from "../../src/pages/personal/notebook/entries";
import { ConfirmDialog } from "../../src/ui/confirmation/dialog";
import { renderRoute } from "../render/route";

function record(collection: Entry["collection"], value: object) {
  return {
    recordId: "1",
    updatedAt: "2026-01-01",
    collection,
    value: { ...value, title: "Registro", href: "/questoes/1" },
  };
}

test("the notebook labels only proven objective answers as alternatives", async () => {
  const entries = [
    record("answer", { choice: "E" }),
    record("answer", { choice: "12", answerFormat: "sum" }),
    record("answer", { writing: "E" }),
    record("note", { body: "E" }),
  ];
  const component = () =>
    entries.map((entry) => (
      <EntryCard
        entry={entry}
        onRemove={() => {}}
        key={entry.collection + JSON.stringify(entry.value)}
      />
    ));
  const html = await renderRoute(
    { path: "/caderno", Component: component },
    "/caderno",
  );

  expect(html).toContain("<dt>Sua resposta</dt><dd>Alternativa <b>E</b></dd>");
  expect(html).toContain("<dt>Sua resposta</dt><dd>Soma <b>12</b></dd>");
  expect(html).toContain('<dl class="recordAnswer" data-written="true">');
  expect(html).toContain("<dt>Sua resposta</dt><dd>E</dd>");
  expect(html.match(/<p>E<\/p>/g)).toHaveLength(1);
  expect(html.match(/class="button primary recordRemove"/g)).toHaveLength(4);
  expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(4);
  expect(html.match(/href="\/questoes\/1"/g)).toHaveLength(4);
});

test("the destructive action names its target and offers a cancel control", async () => {
  const component = () => (
    <ConfirmDialog
      action="Excluir registro"
      title="Excluir registro do acervo?"
      description="A prova de Geografia será excluída do acervo."
      respond={() => {}}
    />
  );
  const html = await renderRoute({ path: "/", Component: component }, "/");

  expect(html).toContain('role="alertdialog"');
  expect(html).toContain("aria-describedby=");
  expect(html).toContain("A prova de Geografia será excluída do acervo.");
  expect(html.indexOf(">Cancelar</button>")).toBeLessThan(
    html.indexOf(">Excluir registro</button>"),
  );
});
