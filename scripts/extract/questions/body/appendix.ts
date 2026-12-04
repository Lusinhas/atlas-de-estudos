import type { Line } from "../../model";
import { letter } from "./markers";

export function appendix(lines: Line[]) {
  const seen = new Set<string>();
  let page = lines[0]?.page;

  for (const [index, line] of lines.entries()) {
    const marker = letter(line);

    if (page !== line.page && seen.has("A") && seen.has("B")) {
      const beginning = lines
        .slice(index, index + 5)
        .find((v) => v.page === line.page && letter(v));

      if (beginning && /^(\(?a[).])$/iu.test(beginning.text)) {
        return index;
      }
    }

    if (marker) {
      seen.add(marker.letter);
    }

    page = line.page;
  }

  return lines.length;
}
