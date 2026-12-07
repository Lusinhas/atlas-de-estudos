import { expect, test } from "bun:test";
import {
  box,
  lathe,
  Mesh,
  type Profile,
  peaks,
  ring,
  sphere,
  spot,
  stride,
  tube,
} from "~/ui/scene/geometry";

type Triangle = { corners: number[][]; normal: number[] };

const spike: Profile = [
  [0, -1],
  [1, -1],
  [0, 1],
];

function triangles(data: Float32Array): Triangle[] {
  const list: Triangle[] = [];

  for (let start = 0; start < data.length; start += stride * 3) {
    const corners = [0, 1, 2].map((corner) => {
      const offset = start + corner * stride;

      return Array.from(data.subarray(offset, offset + 3));
    });

    list.push({ corners, normal: Array.from(data.subarray(start + 3, start + 6)) });
  }

  return list;
}

function outward({ corners, normal }: Triangle) {
  const center = [0, 1, 2].map(
    (axis) => corners[0][axis] + corners[1][axis] + corners[2][axis],
  );

  return center[0] * normal[0] + center[1] * normal[1] + center[2] * normal[2] > 0;
}

test("a caixa tem doze triângulos voltados para fora", () => {
  const mesh = new Mesh();

  box(mesh.place(0), 2, 1, 0.5);

  const faces = triangles(mesh.build());
  expect(faces).toHaveLength(12);
  expect(faces.every(outward)).toBe(true);
});

test("o torno fecha cilindros e cones com faces voltadas para fora", () => {
  const cylinder = new Mesh();
  const cone = new Mesh();

  ring(cylinder.place(0), [0, 1], 1, 8);
  lathe(cone.place(0), spike, 6);

  expect(triangles(cylinder.build())).toHaveLength(32);
  expect(triangles(cylinder.build()).every(outward)).toBe(true);
  expect(triangles(cone.build())).toHaveLength(12);
  expect(triangles(cone.build()).every(outward)).toBe(true);
});

test("o tubo percorre somente o arco pedido", () => {
  const mesh = new Mesh();

  tube(mesh.place(0), 1, 0.2, 8, Math.PI);

  const faces = triangles(mesh.build());
  const corners = faces.flatMap((face) => face.corners);
  const span = (axis: number) => {
    const values = corners.map((corner) => corner[axis]);

    return Math.max(...values) - Math.min(...values);
  };
  expect(faces).toHaveLength(96);
  expect(span(1) / span(0)).toBeCloseTo(0.5, 5);
});

test("a esfera multiplica por quatro as faces do icosaedro a cada nível", () => {
  const mesh = new Mesh();
  const centers: number[] = [];

  sphere(mesh.place(0), 2, (center) => {
    centers.push(Math.hypot(...center));

    return 0;
  });

  const faces = triangles(mesh.build());
  expect(faces).toHaveLength(320);
  expect(faces.every(outward)).toBe(true);
  expect(centers.every((length) => Math.abs(length - 1) < 1e-9)).toBe(true);
});

test("a malha é centralizada e inscrita na esfera unitária", () => {
  const mesh = new Mesh();

  box(mesh.place(0, [5, -3, 2], [0.3, 0.6, 0.9], [3, 1, 2]), 1, 1, 1);

  const corners = triangles(mesh.build()).flatMap((face) => face.corners);
  const radii = corners.map((corner) => Math.hypot(...corner));
  const middle = [0, 1, 2].map((axis) => {
    const values = corners.map((corner) => corner[axis]);

    return (Math.min(...values) + Math.max(...values)) / 2;
  });
  expect(Math.max(...radii)).toBeCloseTo(1, 5);
  expect(middle.every((value) => Math.abs(value) < 1e-5)).toBe(true);
});

test("o posicionamento gira as normais com a peça", () => {
  const mesh = new Mesh();

  box(mesh.place(0, [0, 0, 0], [0, 0, Math.PI / 4]), 1, 1, 1);

  const normals = triangles(mesh.build()).map(({ normal }) => normal);
  const diagonal = normals.some(
    ([x, y]) => Math.abs(x - Math.SQRT1_2) < 1e-6 && Math.abs(y - Math.SQRT1_2) < 1e-6,
  );
  const unit = normals.every((normal) => Math.abs(Math.hypot(...normal) - 1) < 1e-6);
  expect(diagonal).toBe(true);
  expect(unit).toBe(true);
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

test("os vértices do icosaedro são doze direções unitárias", () => {
  expect(peaks).toHaveLength(12);
  expect(peaks.every((peak) => Math.abs(Math.hypot(...peak) - 1) < 1e-9)).toBe(true);
});
