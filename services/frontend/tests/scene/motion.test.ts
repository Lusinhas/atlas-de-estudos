import { expect, test } from "bun:test";
import { advance, camera, due, interval, Orbit, wanted } from "~/ui/scene/motion";

function drawnPerSecond(hertz: number) {
  const period = 1000 / hertz;
  let last = Number.NEGATIVE_INFINITY;
  let drawn = 0;

  for (let frame = 1; frame <= hertz; frame++) {
    const now = frame * period;

    if (due(now, last)) {
      drawn++;
      last = now;
    }
  }

  return drawn;
}

function scale(matrix: Float32Array) {
  return Math.hypot(matrix[0], matrix[1], matrix[2]);
}

function heading(matrix: Float32Array) {
  return Math.atan2(matrix[8], matrix[10]);
}

function extent(view: Float32Array, matrix: Float32Array) {
  const radius = scale(matrix);
  const offsets = [-radius, radius];
  let widest = 0;

  for (const axis of [0, 1, 2]) {
    for (const offset of offsets) {
      const point = [matrix[12], matrix[13], matrix[14], 1];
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

test("limita o desenho a 30 quadros por segundo em telas de qualquer frequência", () => {
  expect(interval).toBeCloseTo(1000 / 30, 6);
  expect(drawnPerSecond(30)).toBe(30);
  expect(drawnPerSecond(60)).toBe(30);
  expect(drawnPerSecond(90)).toBe(30);
  expect(drawnPerSecond(120)).toBe(30);
  expect(drawnPerSecond(144)).toBeGreaterThanOrEqual(28);
  expect(drawnPerSecond(144)).toBeLessThanOrEqual(30);
});

test("o tempo da cena avança pelo intervalo real e não salta depois de pausas", () => {
  expect(advance(1, 1033, 1000)).toBeCloseTo(1.033, 6);
  expect(advance(2, 9000, 1000)).toBeCloseTo(2.1, 6);
  expect(advance(0, 1000, 1500)).toBe(0);
});

test("anima só cenas visíveis e desenha um único quadro com movimento reduzido", () => {
  const hidden = { visible: false, still: false };
  const fresh = { visible: true, still: false };
  const drawn = { visible: true, still: true };

  expect(wanted(hidden, false, true)).toBe(false);
  expect(wanted(fresh, false, true)).toBe(true);
  expect(wanted(drawn, false, true)).toBe(true);
  expect(wanted(fresh, false, false)).toBe(false);
  expect(wanted(fresh, true, true)).toBe(true);
  expect(wanted(drawn, true, true)).toBe(false);
  expect(wanted(hidden, true, true)).toBe(false);
});

test("o objeto principal gira cerca de 20 graus por segundo no eixo vertical", () => {
  const orbit = new Orbit();

  orbit.update(0);

  const start = heading(orbit.matrices[0]);
  orbit.update(1);
  expect(heading(orbit.matrices[0]) - start).toBeCloseTo(0.35, 1);
});

test("as cópias orbitam menores e mais escuras que o objeto principal", () => {
  const orbit = new Orbit();

  expect(orbit.count - 1).toBeGreaterThanOrEqual(3);
  expect(orbit.count - 1).toBeLessThanOrEqual(5);

  for (const time of [0, 3.7, 12.1, 40]) {
    orbit.update(time);
    expect(scale(orbit.matrices[0])).toBeCloseTo(1, 5);
    expect(orbit.shades[0]).toBe(1);

    for (let index = 1; index < orbit.count; index++) {
      expect(scale(orbit.matrices[index])).toBeLessThan(0.3);
      expect(orbit.shades[index]).toBeGreaterThanOrEqual(0.7);
      expect(orbit.shades[index]).toBeLessThan(1);
    }
  }
});

test("a câmera mantém o objeto e as órbitas dentro do quadro", () => {
  const { view } = camera();
  const orbit = new Orbit();

  for (let time = 0; time < 90; time += 0.25) {
    orbit.update(time);
    expect(extent(view, orbit.matrices[0])).toBeLessThan(0.7);

    for (let index = 1; index < orbit.count; index++) {
      expect(extent(view, orbit.matrices[index])).toBeLessThan(0.98);
    }
  }
});
