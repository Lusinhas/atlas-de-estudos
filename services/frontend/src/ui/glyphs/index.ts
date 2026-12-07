import { access } from "./access";
import { actions } from "./actions";
import { sections } from "./sections";
import { status } from "./status";

export const glyphs: Record<string, string> = {
  ...sections,
  ...actions,
  ...status,
  ...access,
};
