const shelf = {
  book: "desk",
  clipboard: "desk",
  notebook: "desk",
  papers: "desk",
  stack: "desk",
  cap: "desk",
  calculator: "desk",
  pencil: "kit",
  stopwatch: "kit",
  target: "kit",
  padlock: "kit",
  magnifier: "kit",
  gear: "kit",
  laptop: "kit",
  phone: "kit",
  bubble: "kit",
  globe: "world",
  flask: "world",
  magnet: "world",
  bulb: "world",
  plant: "world",
  ball: "world",
  palette: "world",
  temple: "world",
  scales: "world",
  signpost: "world",
} as const;

export type Model = keyof typeof shelf;

export type Family = (typeof shelf)[Model];

export const models = Object.keys(shelf) as Model[];

export function isModel(name: unknown): name is Model {
  return typeof name === "string" && Object.hasOwn(shelf, name);
}

export function family(model: Model): Family {
  return shelf[model];
}
