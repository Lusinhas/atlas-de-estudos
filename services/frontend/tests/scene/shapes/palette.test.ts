import { expect, test } from "bun:test";
import { palette, parse, tone } from "~/ui/scene/palette";

const tokens: Record<string, string> = {
  "--area": " #ff0000",
  "--paper": "#ffffff",
  "--scene-metal": "rgb(128, 128, 128)",
  "--scene-ink": "#000",
  "--scene-white": "color(srgb 1 1 1)",
  "--scene-blue": "#6386ff",
  "--scene-sky": "#86a3ff",
  "--scene-navy": "#2a4bcf",
  "--scene-amber": "#ffc04d",
  "--scene-leaf": "#4fd38a",
  "--scene-rose": "#ff7a7a",
  "--paper-line": "#c9d0e0",
  "--control-line": "#5f6e95",
  "--line-strong": "#323d58",
};

function near(actual: ArrayLike<number>, expected: number[]) {
  expect(actual).toHaveLength(expected.length);

  for (const [index, value] of expected.entries()) {
    expect(actual[index]).toBeCloseTo(value, 5);
  }
}

function hex(code: string) {
  return [0, 2, 4].map(
    (offset) => Number.parseInt(code.slice(offset, offset + 2), 16) / 255,
  );
}

test("lê cores hexadecimais curtas, longas e com transparência", () => {
  near(parse("#fff"), [1, 1, 1]);
  near(parse(" #5FCBF0 "), [95 / 255, 203 / 255, 240 / 255]);
  near(parse("#5fcbf080"), [95 / 255, 203 / 255, 240 / 255]);
  near(parse("#0f08"), [0, 1, 0]);
});

test("lê as notações rgb, rgba e color(srgb) do navegador", () => {
  near(parse("rgb(95, 203, 240)"), [95 / 255, 203 / 255, 240 / 255]);
  near(parse("rgb(95 203 240 / 50%)"), [95 / 255, 203 / 255, 240 / 255]);
  near(parse("rgba(0, 51, 255, 0.4)"), [0, 0.2, 1]);
  near(parse("rgb(50% 100% 0%)"), [0.5, 1, 0]);
  near(parse("color(srgb 0.5 0.25 1)"), [0.5, 0.25, 1]);
});

test("usa um cinza neutro quando o token falta ou não é reconhecido", () => {
  for (const value of ["", "var(--area)", "color(display-p3 1 0 0)", "#12"]) {
    near(parse(value), [0.6, 0.6, 0.6]);
  }
});

test("monta a paleta na ordem dos tons a partir dos tokens da página", () => {
  const colors = palette({ getPropertyValue: (name) => tokens[name] ?? "" });
  const slot = (index: number) => colors.subarray(index * 3, index * 3 + 3);

  expect(colors).toHaveLength(Object.keys(tone).length * 3);
  near(slot(tone.area), [1, 0, 0]);
  near(slot(tone.deep), [0.55, 0, 0]);
  near(slot(tone.light), [1, 0.55, 0.55]);
  near(slot(tone.metal), [128 / 255, 128 / 255, 128 / 255]);
  near(slot(tone.ink), [0, 0, 0]);
  near(slot(tone.blue), hex("6386ff"));
  near(slot(tone.navy), hex("2a4bcf"));
  near(slot(tone.amber), hex("ffc04d"));
  near(slot(tone.tile), hex("5f6e95"));
  near(slot(tone.ground), hex("323d58"));
});
