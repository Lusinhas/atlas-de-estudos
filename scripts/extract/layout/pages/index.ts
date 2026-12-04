import type { Columns, Line, Page } from "../../model";
import { bands } from "./bands";
import { gutter } from "./columns";

export { choiceNumber } from "./columns";
export { PageMargins } from "./margins";

export function pageBands(page: Page, lines: Line[], mode: Columns) {
  return bands(page, lines, gutter(lines, page.width, mode));
}
