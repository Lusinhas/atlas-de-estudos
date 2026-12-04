import type { Columns, Line, Page } from "../model";
import { options } from "./options";
import { PageMargins, pageBands } from "./pages";

export function reading(pages: Page[], columns: Columns = "auto"): Line[] {
  const margins = new PageMargins(pages);

  return pages.flatMap((page) => {
    const groups = pageBands(page, margins.content(page), columns);
    const ordered = groups.flatMap(options);

    return options(ordered);
  });
}
