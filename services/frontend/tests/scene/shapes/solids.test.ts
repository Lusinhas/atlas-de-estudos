import { expect, test } from "bun:test";
import { Mesh, span, stride } from "~/ui/scene/geometry";
import {
  box,
  lathe,
  leaves,
  type Profile,
  peaks,
  ring,
  sphere,
  tube,
} from "~/ui/scene/solids";

type Corner = { point: number[]; normal: number[] };

const spike: Profile = [
  [0, -1],
  [1, -1],
  [0, 1],
];

function corners(surface: Float32Array): Corner[] {
  return Array.from({ length: surface.length / stride }, (_, index) => ({
    point: Array.from(surface.subarray(index * stride, index * stride + 3)),
    normal: Array.from(surface.subarray(index * stride + 3, index * stride + 6)),
  }));
}

function outward({ point, normal }: Corner) {
  return point[0] * normal[0] + point[1] * normal[1] + point[2] * normal[2];
}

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

test("o torno fecha cilindros e cones e alisa as laterais redondas", () => {
  const cylinder = new Mesh();
  const cone = new Mesh();
  const round = new Mesh();

  ring(cylinder.place(0), [0, 1], 1, 8, Math.PI / 8);
  lathe(cone.place(0), spike, 6);
  ring(round.place(0), [0, 1], 1, 24, 0);

  const sides = corners(round.build().surface).filter(
    ({ normal }) => Math.abs(normal[2]) < 1e-6,
  );
  const radial = sides.every(
    (corner) => outward(corner) / Math.hypot(corner.point[0], corner.point[1]) > 0.99,
  );
  const rims = round.build().lines.length / span;

  expect(corners(cylinder.build().surface)).toHaveLength(96);
  expect(corners(cone.build().surface)).toHaveLength(36);
  expect(sides.length).toBeGreaterThan(0);
  expect(radial).toBe(true);
  expect(rims).toBe(48);
});

test("o tubo percorre somente o arco pedido e o torno gira em outro eixo", () => {
  const arc = new Mesh();
  const sideways = new Mesh();

  tube(arc.place(0), 1, 0.2, 8, Math.PI);
  lathe(sideways.place(0), spike, 12, Math.PI * 2, 0, 0);

  const points = corners(arc.build().surface).map(({ point }) => point);
  const turned = corners(sideways.build().surface).map(({ point }) => point);
  const extent = (list: number[][], axis: number) => {
    const values = list.map((point) => point[axis]);

    return Math.max(...values) - Math.min(...values);
  };

  expect(points).toHaveLength(8 * 12 * 6);
  expect(extent(points, 1) / extent(points, 0)).toBeCloseTo(0.5, 5);
  expect(extent(turned, 0)).toBeGreaterThan(extent(turned, 1) * 0.99);
});

test("a esfera é lisa, sem arestas de dobra, e mantém os contornos entre cores", () => {
  const plain = new Mesh();
  const patched = new Mesh();

  sphere(plain.place(0), 2, () => 0);
  sphere(patched.place(0), 2, ([x]) => (x > 0.5 ? 2 : 0));

  const list = corners(plain.build().surface);

  expect(list).toHaveLength(320 * 3);
  expect(list.every((corner) => outward(corner) > 0.99)).toBe(true);
  expect(plain.build().lines).toHaveLength(0);
  expect(patched.build().lines.length).toBeGreaterThan(0);
});

test("os vértices do icosaedro são doze direções unitárias", () => {
  expect(peaks).toHaveLength(12);
  expect(peaks.every((peak) => Math.abs(Math.hypot(...peak) - 1) < 1e-9)).toBe(true);
});
