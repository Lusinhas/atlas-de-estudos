import { expect, test } from "bun:test";
import {
  advance,
  due,
  type Framing,
  interval,
  Orbit,
  paused,
  rig,
  wanted,
} from "~/ui/scene/motion";

const band: Framing = { preset: "band", still: false, orbit: true, floor: false };
const hero: Framing = { preset: "hero", still: false, orbit: false, floor: true };
const icon: Framing = { preset: "band", still: true, orbit: false, floor: true };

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

test("cada predefinição escolhe órbitas, chão, balanço e enquadramento", () => {
  expect(rig(band)).toMatchObject({ satellites: true, sway: 1, fit: false });
  expect(rig(hero)).toMatchObject({ floor: true, rate: 0.175, fit: true });
  expect(rig(icon)).toMatchObject({
    satellites: false,
    rate: 0,
    still: true,
    fit: true,
  });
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

    const start = Math.atan2(orbit.matrices[0][8], orbit.matrices[0][10]);

    orbit.update(1);
    expect(Math.atan2(orbit.matrices[0][8], orbit.matrices[0][10]) - start).toBeCloseTo(
      rate,
      1,
    );
  }
});

test("limita o desenho a 30 quadros por segundo em qualquer frequência de tela", () => {
  expect(interval).toBeCloseTo(1000 / 30, 6);
  expect(drawnPerSecond(60)).toBe(30);
  expect(drawnPerSecond(90)).toBe(30);
  expect(drawnPerSecond(120)).toBe(30);
  expect(drawnPerSecond(144)).toBeGreaterThanOrEqual(28);
});

test("o tempo da cena avança pelo intervalo real e não salta depois de pausas", () => {
  expect(advance(1, 1033, 1000)).toBeCloseTo(1.033, 6);
  expect(advance(2, 9000, 1000)).toBeCloseTo(2.1, 6);
  expect(advance(0, 1000, 1500)).toBe(0);
});

test("a pausa global e o movimento reduzido levam a um único quadro parado", () => {
  const root = (motion?: string) => ({ dataset: { motion } }) as unknown as HTMLElement;
  const fresh = { visible: true, still: false };
  const drawn = { visible: true, still: true };

  expect(paused(root("paused"), false)).toBe(true);
  expect(paused(root(undefined), true)).toBe(true);
  expect(paused(root(undefined), false)).toBe(false);
  expect(wanted(fresh, true, true)).toBe(true);
  expect(wanted(drawn, true, true)).toBe(false);
  expect(wanted(drawn, false, true)).toBe(true);
  expect(wanted({ visible: false, still: false }, false, true)).toBe(false);
  expect(wanted(fresh, false, false)).toBe(false);
});
