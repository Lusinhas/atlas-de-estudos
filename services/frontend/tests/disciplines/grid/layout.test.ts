import { expect, test } from "bun:test";
import { fieldSets } from "~/features/editor/fields";
import { layoutOf, spanOf } from "~/features/editor/grid";
import { choices, filter, labelOf, resolve } from "~/features/editor/relation";

const columns: Record<string, number> = { wide: 6, "span-2": 2, "span-4": 4 };

test("cada linha da grade de campos termina na mesma borda e usa todos os campos", () => {
  for (const [resource, fields] of Object.entries(fieldSets)) {
    const visible = fields.filter((key) => key !== "publication" && key !== "answer");
    const lines = layoutOf(resource, visible).flatMap(([, rows]) => rows);
    const ragged = lines
      .map((line) => {
        const used = line.map((key) => columns[spanOf(line, key) ?? ""] ?? 3);

        return [resource, line.join(", "), used.reduce((sum, span) => sum + span, 0)];
      })
      .filter(([, , total]) => total !== 6);

    expect(ragged).toEqual([]);
    expect(lines.flat().toSorted()).toEqual(visible.toSorted());
  }
});

test("o vínculo mostra o nome e o contexto, sem expor o identificador", () => {
  const list = choices([
    { id: "p1", title: "Caderno de aferição", institution: { shortName: "BL" } },
    { id: "m1", title: "Misturas", courseTitle: "Química" },
    { id: "m2", title: "Misturas", courseTitle: "Química" },
  ]);

  expect(list.map((choice) => choice.label)).toEqual([
    "Caderno de aferição (BL)",
    "Misturas · Química",
    "Misturas · Química",
  ]);
  expect(list.map((choice) => [choice.title, choice.detail])).toEqual([
    ["Caderno de aferição", "BL"],
    ["Misturas", "Química"],
    ["Misturas", "Química"],
  ]);
  expect(labelOf(list, "p1")).toBe("Caderno de aferição (BL)");
  expect(labelOf(list, "fora-da-lista")).toBe("fora-da-lista");
  expect(resolve(list, " Caderno de aferição (BL) ")).toBe("p1");
  expect(resolve(list, "m2")).toBe("m2");
  expect(resolve(list, "colado-de-outro-lugar")).toBe("colado-de-outro-lugar");
  expect(resolve(list, "")).toBe("");
});

test("a busca do vínculo ignora acentos e mostra tudo quando o nome está completo", () => {
  const list = choices([
    { id: "p1", title: "Caderno de aferição", institution: { shortName: "BL" } },
    { id: "m1", title: "Misturas", courseTitle: "Química" },
  ]);

  expect(filter(list, "quimica", "").map((choice) => choice.id)).toEqual(["m1"]);
  expect(filter(list, "AFERICAO", "").map((choice) => choice.id)).toEqual(["p1"]);
  expect(filter(list, "Caderno de aferição (BL)", "p1")).toHaveLength(2);
  expect(filter(list, "", "")).toHaveLength(2);
});
