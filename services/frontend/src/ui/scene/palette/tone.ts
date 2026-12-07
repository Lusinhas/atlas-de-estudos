export const tone = {
  area: 0,
  deep: 1,
  paper: 2,
  metal: 3,
  ink: 4,
  light: 5,
  white: 6,
  blue: 7,
  sky: 8,
  navy: 9,
  amber: 10,
  leaf: 11,
  rose: 12,
  line: 13,
  tile: 14,
  ground: 15,
} as const;

export type Tone = keyof typeof tone;
