import { type Tone, tone } from "./tone";

export type Color = readonly [number, number, number];

type Style = Pick<CSSStyleDeclaration, "getPropertyValue">;

const tokens: Partial<Record<Tone, string>> = {
  area: "--area",
  paper: "--paper",
  metal: "--text-soft",
  ink: "--surface",
  white: "--select",
  blue: "--blue-400",
  sky: "--blue-300",
  navy: "--blue-600",
  amber: "--warning",
  leaf: "--success",
  rose: "--danger",
  line: "--paper-line",
  tile: "--control-line",
  ground: "--line-strong",
};

const neutral: Color = [0.6, 0.6, 0.6];

export function palette(style: Style) {
  const colors: Color[] = [];

  for (const [name, token] of Object.entries(tokens)) {
    colors[tone[name as Tone]] = parse(style.getPropertyValue(token));
  }

  colors[tone.deep] = mix(colors[tone.area], colors[tone.ink], 0.45);
  colors[tone.light] = mix(colors[tone.area], colors[tone.white], 0.55);

  return Float32Array.from(colors.flat());
}

export function parse(text: string): Color {
  const value = text.trim().toLowerCase();
  const hex = /^#([\da-f]{3,8})$/.exec(value)?.[1];

  if (hex) {
    return digits(hex);
  }

  const channels = /^(rgba?|color)\((?:srgb\s+)?([^)]+)\)$/.exec(value);

  return channels ? numbers(channels[2], channels[1] === "color" ? 1 : 255) : neutral;
}

function digits(hex: string): Color {
  const short = hex.length < 6;
  const [r, g, b] = [0, 1, 2].map((index) => {
    const pair = short ? hex[index].repeat(2) : hex.slice(index * 2, index * 2 + 2);

    return Number.parseInt(pair, 16) / 255;
  });

  return [r, g, b];
}

function numbers(list: string, scale: number): Color {
  const [r, g, b] = list
    .split(/[\s,/]+/)
    .slice(0, 3)
    .map((part) => Number.parseFloat(part) / (part.endsWith("%") ? 100 : scale));

  return [r, g, b].every(Number.isFinite) ? [r, g, b] : neutral;
}

function mix(from: Color, to: Color, amount: number): Color {
  const [r, g, b] = from.map((value, index) => value + (to[index] - value) * amount);

  return [r, g, b];
}
