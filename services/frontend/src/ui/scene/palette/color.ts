import { type Tone, tone } from "./tone";

export type Color = readonly [number, number, number];

export type Reader = (token: string) => string;

const tokens: Record<Tone, string> = {
  paper: "--scene-paper",
  wash: "--scene-wash",
  ink: "--scene-ink",
  accent: "--scene-area",
  tint: "--scene-tint",
};

const neutral: Color = [0.6, 0.6, 0.6];

export function palette(read: Reader) {
  const colors: Color[] = [];

  for (const [name, token] of Object.entries(tokens)) {
    colors[tone[name as Tone]] = parse(read(token));
  }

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
