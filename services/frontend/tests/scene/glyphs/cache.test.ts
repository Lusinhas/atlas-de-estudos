import { expect, test } from "bun:test";
import { shelfKey } from "~/ui/scene/cache";
import type { Settings } from "~/ui/scene/render";
import { waits } from "~/ui/scene/view/launch";

const glyph = {
  model: "book",
  variant: "glyph",
  preset: "band",
  still: true,
  orbit: false,
  floor: false,
} as Settings;
const tile = { clientWidth: 24, clientHeight: 24 };
const light = [0.98, 0.97, 0.95, 0.1, 0.1, 0.1];

test("the stored still depends on the model, the size and the colors", () => {
  const key = shelfKey(glyph, tile, light);

  expect(shelfKey(glyph, tile, light)).toBe(key);
  expect(shelfKey({ ...glyph, model: "atom" }, tile, light)).not.toBe(key);
  expect(shelfKey(glyph, { clientWidth: 48, clientHeight: 48 }, light)).not.toBe(key);
  expect(shelfKey(glyph, tile, [0.1, 0.1, 0.1, 0.9, 0.9, 0.9])).not.toBe(key);
  expect(shelfKey({ ...glyph, variant: "illustration" }, tile, light)).not.toBe(key);
});

test("tiles visible at mount start without waiting for idle time", () => {
  expect(waits(true, true)).toBe(false);
  expect(waits(false, true)).toBe(true);
  expect(waits(true, false)).toBe(true);
});
