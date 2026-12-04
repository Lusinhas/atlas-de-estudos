import { expect, spyOn, test } from "bun:test";
import { notebook } from "@atlas/notebook";
import { renderToStaticMarkup } from "react-dom/server";

import { Capture } from "../../src/data/notebook";
import { EssayDraft } from "../../src/pages/writing/draft";

test("the native draft accepts text before hydration and notes retain their count", () => {
  const fields = { id: "futebol", title: "Futebol", href: "/redacoes/futebol" };
  const entry = { recordId: fields.id, updatedAt: "2026-11-30T12:00:00Z" };
  const snapshot = spyOn(notebook, "server").mockReturnValue([
    { ...entry, collection: "essay", value: { text: "Minha redação" } },
    { ...entry, collection: "note", value: { body: "Minha anotação" } },
  ]);

  try {
    const essay = renderToStaticMarkup(<EssayDraft {...fields} />);
    const note = renderToStaticMarkup(
      <Capture {...fields} collection="note" label="Anotação" />,
    );

    expect(essay).not.toContain("Minha redação");
    expect(essay).toMatch(/<textarea id="rascunho"[^>]*><\/textarea>/);
    expect(essay).not.toMatch(/<textarea[^>]*(?:readonly|disabled|name=)/i);
    expect(essay).not.toContain("<fieldset");
    expect(essay).not.toContain("<form");
    expect(essay).toMatch(/<button[^>]*disabled/);
    expect(essay).toContain("Salvar rascunho");
    expect(essay).toContain('role="status"');
    expect(essay).not.toContain("palavras");
    expect(note).toContain("2 palavras");
  } finally {
    snapshot.mockRestore();
  }
});
