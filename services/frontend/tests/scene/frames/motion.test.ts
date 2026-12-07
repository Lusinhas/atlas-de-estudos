import { expect, test } from "bun:test";
import { advance, due, interval, paused, wanted } from "~/ui/scene/motion";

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

test("limita o desenho a 30 quadros por segundo em telas de qualquer frequência", () => {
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
