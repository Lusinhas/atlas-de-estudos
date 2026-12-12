import { expect, test } from "bun:test";
import { Mesh, span, spot, stride } from "~/ui/scene/geometry";
import { box } from "~/ui/scene/solids";

function field(data: Float32Array, size: number, start: number, count: number) {
  return Array.from({ length: data.length / size }, (_, index) =>
    Array.from(data.subarray(index * size + start, index * size + start + count)),
  );
}

test("a malha e os traços são centralizados e inscritos na esfera unitária", () => {
  const mesh = new Mesh();

  box(mesh.place(0, [5, -3, 2], [0.3, 0.6, 0.9], [3, 1, 2]), 1, 1, 1);
  mesh.line([0, 0, 0], [0, 4, 0]);

  const { surface, lines } = mesh.build();
  const points = [
    ...field(surface, stride, 0, 3),
    ...field(lines, span, 0, 3),
    ...field(lines, span, 3, 3),
  ];
  const middle = [0, 1, 2].map((axis) => {
    const values = points.map((point) => point[axis]);

    return (Math.min(...values) + Math.max(...values)) / 2;
  });

  expect(Math.max(...points.map((point) => Math.hypot(...point)))).toBeCloseTo(1, 5);
  expect(middle.every((value) => Math.abs(value) < 1e-5)).toBe(true);
});

test("o contorno de cada vértice é a média unitária das faces da peça", () => {
  const mesh = new Mesh();

  box(mesh.place(5, [2, 0, 0]), 1, 1, 1);

  const { surface } = mesh.build();
  const outlines = field(surface, stride, 7, 3);
  const corner = 1 / Math.sqrt(3);

  expect(
    outlines.every((outline) =>
      outline.every((v) => Math.abs(Math.abs(v) - corner) < 1e-5),
    ),
  ).toBe(true);
  expect(new Set(field(surface, stride, 6, 1).flat())).toEqual(new Set([5]));
});

test("as linhas de detalhe seguem a peça e guardam o peso do traço", () => {
  const mesh = new Mesh();

  mesh.place(0, [1, 0, 0]).line([0, 0, 0], [0, 1, 0], 0.5);
  box(mesh.place(0), 0.1, 0.1, 0.1);

  const { lines } = mesh.build();
  const weights = field(lines, span, 6, 1).flat();

  expect(weights).toContain(0.5);
  expect(weights.filter((weight) => weight === 1)).toHaveLength(12);
});

test("as peças inclinadas e giradas partem da mesma origem da obra", () => {
  const ahead = spot([1, 2, 3], Math.PI / 2, 0, [1, 0, 0]);
  const raised = spot([0, 0, 0], 0, -Math.PI / 2, [0, 0, 1]);

  for (const [axis, value] of [1, 2, 2].entries()) {
    expect(ahead[axis]).toBeCloseTo(value, 9);
  }

  for (const [axis, value] of [0, 1, 0].entries()) {
    expect(raised[axis]).toBeCloseTo(value, 9);
  }
});
