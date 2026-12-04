import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";
import { localStudy, localTables } from "../../src/offline/material/tables";
import { Material } from "../../src/ui/material";

test("a cópia antiga da aula normaliza somente suas tabelas sem modificar o pacote", () => {
  const blocks: ContentBlock[] = [
    { type: "paragraph", role: "body", text: "O texto usa (x−r)²." },
    { type: "table", headers: ["Fator presente"], rows: [["(x−r)²"], ["\\(x^3\\)"]] },
  ];
  const normalized = localTables(blocks, "matematica");
  const html = renderToStaticMarkup(<Material blocks={normalized} />);
  expect(html).toContain('application/x-tex">(x-r)^{2}</annotation>');
  expect(html).toContain('application/x-tex">x^3</annotation>');
  expect(html).toContain("O texto usa (x−r)².");
  expect(localTables(normalized, "matematica")).toEqual(normalized);
  expect(blocks[1]).toEqual({
    type: "table",
    headers: ["Fator presente"],
    rows: [["(x−r)²"], ["\\(x^3\\)"]],
  });
  const guided = {
    title: "Leitura",
    invite: "",
    definition: "",
    steps: [
      {
        label: "Dados",
        rows: [["Fator", "(x−r)²"] as [string, string]],
        explanation: "",
      },
    ],
    refs: [],
  };
  const study = localStudy(
    { guided, unit: null, concept: null, examples: [] },
    "matematica",
  );
  expect(study?.guided?.steps[0]?.rows[0]?.[1]).toBe("\\((x-r)^{2}\\)");
});
