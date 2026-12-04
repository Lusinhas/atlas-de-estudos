import { expect, test } from "bun:test";

import { restoreGrid } from "../../src/archive/grids";
import { original, printed } from "./index";

test("o recorte impresso conserva as células da alternativa", async () => {
  const material = { statement: [] };
  const choice = { id: "a", letter: "A", content: original };
  const corrected = await restoreGrid(printed, material, [choice]);

  expect(corrected.choices[0]?.content).toEqual([
    {
      type: "table",
      headers: ["Relação ecológica", "Impacto imediato"],
      rows: [
        [
          "Predação",
          "Formação das marés vermelhas e desoxigenação das águas oceânicas.",
        ],
      ],
    },
  ]);
  expect(corrected.choices[0]?.id).toBe("a");
  expect(choice.content).toBe(original);
});

test("os mesmos fragmentos em outra questão e as revisões são preservados", async () => {
  const material = { statement: [] };
  const choice = { letter: "A", content: original };
  const foreign = await restoreGrid("outra-prova", material, [choice]);
  const edited = {
    ...choice,
    content: [...original, { type: "paragraph", text: "Nota." }],
  };
  const revision = await restoreGrid(printed, material, [edited]);

  expect(foreign.choices[0]).toBe(choice);
  expect(revision.choices[0]).toBe(edited);
});
