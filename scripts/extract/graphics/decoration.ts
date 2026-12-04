import type { Box, Page } from "../model";

export function decorations(pages: Page[]) {
  const repeated = new Map<string, number>();

  for (const page of pages) {
    const seen = new Set(
      page.graphics
        .filter((box) => atEdge(page, box))
        .map((box) => signature(page, box)),
    );

    for (const key of seen) {
      repeated.set(key, (repeated.get(key) ?? 0) + 1);
    }
  }

  return (page: Page, box: Box) => {
    const almostFull =
      (box[2] - box[0]) * (box[3] - box[1]) > 0.88 * page.width * page.height;

    return (
      almostFull ||
      (atEdge(page, box) && (repeated.get(signature(page, box)) ?? 0) >= 2) ||
      band(page, box)
    );
  };
}

function atEdge(page: Page, box: Box) {
  return box[3] < page.height * 0.09 || box[1] > page.height * 0.94;
}

function signature(page: Page, box: Box) {
  return box
    .map((v, i) => Math.round((v / (i % 2 ? page.height : page.width)) * 130))
    .join("/");
}

function band(page: Page, box: Box) {
  if (box[3] - box[1] > Math.min(60, page.height * 0.065)) {
    return false;
  }

  const contained = page.lines.filter(
    ({ box: [x, y, r, b] }) =>
      x >= box[0] - 2 && r <= box[2] + 2 && y >= box[1] - 2 && b <= box[3] + 2,
  );

  return (
    contained.length === 1 &&
    /^(?:quest[ãa]o\s*)?(?:[a-z]{0,3}\d{1,3})[.:)]?$/iu.test(
      contained[0]?.text.trim() ?? "",
    )
  );
}
