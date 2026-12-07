import { access } from "./access";
import { actions } from "./actions";
import { sections } from "./sections";
import { status } from "./status";

export type Glyph = readonly [box: number, ...paths: string[]];

export const glyphs: Record<string, Glyph> = {
  ...sections,
  ...actions,
  ...status,
  ...access,
};

export function glyph(name: string): Glyph {
  return Object.hasOwn(glyphs, name) ? glyphs[name] : glyphs.lesson;
}
