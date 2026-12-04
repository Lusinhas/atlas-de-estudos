import type { Box, Extracted, Page } from "../model";
import type { Region } from "../pdf";
import { chartRows } from "./charts";
import { decorations } from "./decoration";
import { boxes, type Slot, sections } from "./slots";

export interface Illustration extends Region {
  owners: string[];
}

export function illustrations(pages: Page[], items: Extracted[]) {
  const slots = items.flatMap((q) =>
    sections(q).flatMap((s) => boxes(`${q.label}/${s.name}`, s.lines)),
  );
  const result: Illustration[] = [];
  const decoration = decorations(pages);

  for (const page of pages) {
    const local = slots.filter((s) => s.page === page.number);

    for (const box of page.graphics) {
      if (decoration(page, box)) {
        continue;
      }

      const parts = chartRows(page, box, items);

      if (parts) {
        result.push(...parts);
        continue;
      }

      const owners = matching(box, local);
      result.push({ page: page.number, box, owners });
    }
  }

  return result;
}

function matching(box: Box, slots: Slot[]) {
  const ranked = slots
    .map((slot) => ({ slot, cost: distance(box, slot) }))
    .filter(({ cost }) => cost < 100)
    .sort((a, b) => a.cost - b.cost);
  const first = ranked[0];

  if (!first) {
    return [];
  }

  const ties = ranked.filter(({ cost }) => cost <= first.cost + 2);
  const geometry = JSON.stringify(first.slot.lines.map((l) => l.box));

  if (
    ties.some(({ slot }) => JSON.stringify(slot.lines.map((l) => l.box)) !== geometry)
  ) {
    return [];
  }

  return ties.map(({ slot }) => slot.key);
}

function distance(b: Box, slot: Slot) {
  const [x, y, right, bottom] = slot.box;
  const dx = Math.max(x - b[2], b[0] - right, 0);
  const dy = Math.max(y - b[3], b[1] - bottom, 0);
  const centered = (b[1] + b[3]) / 2 >= y && (b[1] + b[3]) / 2 <= bottom;
  const inside = centered && x <= (b[0] + b[2]) / 2 && (b[0] + b[2]) / 2 <= right;

  return dx * 2.5 + dy + (inside ? 0 : 12);
}
