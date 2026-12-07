import { Mesh } from "~/ui/scene/geometry";
import { globe } from "./globe";
import { book, clipboard, notebook } from "./paper";
import { stopwatch, target } from "./round";
import { gear, magnifier, padlock, pencil } from "./tools";

const builders = {
  book,
  clipboard,
  pencil,
  stopwatch,
  target,
  notebook,
  padlock,
  magnifier,
  globe,
  gear,
};

export type Model = keyof typeof builders;

export const models = Object.keys(builders) as Model[];

export function isModel(name: unknown): name is Model {
  return typeof name === "string" && Object.hasOwn(builders, name);
}

export function build(model: Model) {
  const mesh = new Mesh();
  builders[model](mesh);

  return mesh.build();
}
