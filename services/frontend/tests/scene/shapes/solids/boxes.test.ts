import { expect, test } from "bun:test";
import { Mesh, span } from "~/ui/scene/geometry";
import { box, leaves } from "~/ui/scene/solids";
import { corners, outward } from "./fixture";

test("a caixa tem doze triângulos voltados para fora e doze arestas de tinta", () => {
  const mesh = new Mesh();

  box(mesh.place(0), 2, 1, 0.5);

  const { surface, lines } = mesh.build();

  expect(corners(surface)).toHaveLength(36);
  expect(corners(surface).every((corner) => outward(corner) > 0)).toBe(true);
  expect(lines.length / span).toBe(12);
});

test("o bloco de folhas acrescenta linhas finas nas quatro bordas", () => {
  const mesh = new Mesh();

  leaves(mesh.place(0), 1.4, 0.3, 1);

  const { lines } = mesh.build();
  const weights = Array.from(
    { length: lines.length / span },
    (_, index) => lines[index * span + 6],
  );

  expect(weights.filter((weight) => weight === 1)).toHaveLength(12);
  expect(weights.filter((weight) => weight < 1)).toHaveLength(12);
});
