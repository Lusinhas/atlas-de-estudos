import { expect, test } from "bun:test";
import { palette, parse, tone } from "~/ui/scene/palette";

const tokens: Record<string, string> = {
  "--scene-paper": "#fbf8f1",
  "--scene-wash": "rgb(230, 225, 213)",
  "--scene-ink": "#24262b",
  "--scene-area": " #2348c9",
  "--scene-tint": "color(srgb 0.75 0.79 0.9)",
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

test("monta papel, aguada, tinta, destaque e tom claro a partir dos tokens", () => {
  const colors = palette((name) => tokens[name] ?? "");
  const slot = (index: number) => colors.subarray(index * 3, index * 3 + 3);

  expect(colors).toHaveLength(Object.keys(tone).length * 3);
  near(slot(tone.paper), hex("fbf8f1"));
  near(slot(tone.wash), [230 / 255, 225 / 255, 213 / 255]);
  near(slot(tone.ink), hex("24262b"));
  near(slot(tone.accent), hex("2348c9"));
  near(slot(tone.tint), [0.75, 0.79, 0.9]);
});
