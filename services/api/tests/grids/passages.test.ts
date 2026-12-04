import { expect, test } from "bun:test";

import { fixPassages } from "../../src/archive/grids/passages";
import { fingerprint } from "../../src/archive/grids/signature";

test("reconstrói intervalos independentes nas coordenadas originais", async () => {
  const statement = ["uma", "duas", "três", "quatro", "cinco"];
  const ranges = [
    {
      start: 0,
      count: 2,
      digest: await fingerprint(statement.slice(0, 2)),
      replacement: ["A"],
    },
    {
      start: 3,
      count: 2,
      digest: await fingerprint(statement.slice(3)),
      replacement: ["B", "C"],
    },
  ];

  expect(await fixPassages(statement, ranges)).toEqual(["A", "três", "B", "C"]);
  const revised = ["texto editado", ...statement.slice(1)];

  expect(await fixPassages(revised, ranges)).toEqual([
    "texto editado",
    "duas",
    "três",
    "B",
    "C",
  ]);
  expect(statement).toEqual(["uma", "duas", "três", "quatro", "cinco"]);
});
