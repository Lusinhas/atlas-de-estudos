import type { Box, Extracted, Page } from "../model";
import type { Illustration } from "./assignment";

export function chartRows(page: Page, frame: Box, items: Extracted[]) {
  const panels = (page.images ?? []).filter(
    (box) =>
      box[0] > frame[0] && box[2] < frame[2] && box[1] > frame[1] && box[3] < frame[3],
  );

  for (const item of items) {
    const anchors = item.choices.map((choice) => choice.lines[0]);

    if (
      anchors.length < 2 ||
      panels.length < anchors.length ||
      !anchors.every(
        (a) =>
          a &&
          a.page === page.number &&
          a.box[0] >= frame[0] - 2 &&
          a.box[2] <= frame[2] &&
          a.box[1] > frame[1] &&
          a.box[3] < frame[3],
      ) ||
      !item.choices.every((c) => c.lines.every((l) => !l.text.trim()))
    ) {
      continue;
    }

    const rows = anchors.flatMap((a) => (a ? [a.box] : []));
    const first = rows[0];

    if (
      !first ||
      !rows.every(
        (a, i) =>
          Math.abs(a[0] - first[0]) < 5 &&
          (!i || a[1] > (rows[i - 1]?.[3] ?? Infinity)),
      )
    ) {
      continue;
    }

    const groups = rows.map((a) =>
      panels.filter((p) => p[0] > a[2] && p[1] <= a[3] + 5 && p[3] >= a[1] - 5),
    );

    if (
      groups.some((g) => !g.length) ||
      new Set(groups.flat()).size !== panels.length ||
      groups.flat().length !== panels.length
    ) {
      continue;
    }

    const x = Math.max(frame[0], Math.min(...panels.map((p) => p[0])) - 12);
    const top = Math.min(...panels.map((p) => p[1]));
    const sections: Illustration[] = [];

    if (
      page.lines.some(
        (l) =>
          l.text.trim() &&
          l.box[0] >= x &&
          l.box[2] <= frame[2] &&
          l.box[1] >= frame[1] &&
          l.box[3] < top,
      )
    ) {
      sections.push({
        page: page.number,
        box: [x, frame[1], frame[2], top - 1],
        owners: [`${item.label}/statement`],
      });
    }

    for (const [i, group] of groups.entries()) {
      const box: Box = [
        x,
        Math.min(...group.map((b) => b[1])) - 1,
        frame[2],
        Math.min(frame[3], Math.max(...group.map((b) => b[3])) + 3),
      ];
      sections.push({
        page: page.number,
        box,
        owners: [`${item.label}/choice-${item.choices[i]?.letter}`],
      });
    }

    return sections;
  }
}
