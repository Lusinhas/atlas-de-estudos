export const tone = {
  paper: 0,
  wash: 1,
  ink: 2,
  accent: 3,
  tint: 4,
} as const;

export const finish = {
  toon: 0,
  flat: 16,
  minor: 32,
} as const;

export type Tone = keyof typeof tone;
