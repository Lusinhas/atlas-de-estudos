import { expect, test } from "bun:test";
import { camera, type Framing, Orbit, rig } from "~/ui/scene/motion";

const band: Framing = { preset: "band", still: false, orbit: true, floor: false };
const hero: Framing = { preset: "hero", still: false, orbit: false, floor: true };
const icon: Framing = { preset: "band", still: true, orbit: false, floor: false };

function scale(matrix: Float32Array) {
  return Math.hypot(matrix[0], matrix[1], matrix[2]);
}

function heading(matrix: Float32Array) {
  return Math.atan2(matrix[8], matrix[10]);
}

function extent(view: Float32Array, matrix: Float32Array) {
  const radius = scale(matrix);
  let widest = 0;

  for (const axis of [0, 1, 2]) {
    for (const offset of [-radius, radius]) {
      const point = [matrix[12], matrix[13], matrix[14]];
      point[axis] += offset;

      const [x, y, , w] = [0, 1, 2, 3].map(
        (row) =>
          view[row] * point[0] +
          view[4 + row] * point[1] +
          view[8 + row] * point[2] +
          view[12 + row],
      );
      widest = Math.max(widest, Math.abs(x / w), Math.abs(y / w));
    }
  }

  return widest;
}

test("cada predefinição escolhe órbitas, chão, balanço e distância", () => {
  expect(rig(band)).toMatchObject({ satellites: true, floor: false, sway: 1 });
  expect(rig(hero)).toMatchObject({ satellites: false, floor: true, rate: 0.175 });
  expect(rig(icon)).toMatchObject({ satellites: false, rate: 0 });
  expect(rig({ ...band, orbit: false }).distance).toBeLessThan(rig(band).distance);
  expect(rig({ ...band, floor: true }).sway).toBe(0);
});

test("o objeto gira cerca de 20 graus por segundo na faixa e 10 na abertura", () => {
  for (const [framing, rate] of [
    [band, 0.35],
    [hero, 0.175],
  ] as const) {
    const orbit = new Orbit(rig(framing));

    orbit.update(0);

    const start = heading(orbit.matrices[0]);
    orbit.update(1);
    expect(heading(orbit.matrices[0]) - start).toBeCloseTo(rate, 1);
  }
});

test("as cópias só aparecem na faixa e ficam menores e mais escuras", () => {
  const orbit = new Orbit(rig(band));

  expect(orbit.count).toBe(5);
  expect(new Orbit(rig(hero)).count).toBe(1);
  expect(new Orbit(rig(icon)).count).toBe(1);

  for (const time of [0, 3.7, 40]) {
    orbit.update(time);
    expect(scale(orbit.matrices[0])).toBeCloseTo(1, 5);

    for (let index = 1; index < orbit.count; index++) {
      expect(scale(orbit.matrices[index])).toBeLessThan(0.3);
      expect(orbit.shades[index]).toBeLessThan(1);
    }
  }
});

test("a câmera de cada predefinição mantém o objeto e as órbitas no quadro", () => {
  for (const [framing, aspect] of [
    [band, 1],
    [hero, 560 / 440],
    [icon, 1],
    [band, 0.6],
  ] as const) {
    const setup = rig(framing);
    const { view } = camera(setup, aspect);
    const orbit = new Orbit(setup);

    for (let time = 0; time < 60; time += 0.5) {
      orbit.update(time);

      for (let index = 0; index < orbit.count; index++) {
        expect(extent(view, orbit.matrices[index])).toBeLessThan(0.98);
      }
    }
  }
});
