import type { Box } from "../../model";

export function clusters(images: Box[], paths: Box[]) {
  const boxes: Box[] = [];
  const ordered = paths.sort((a, b) => a[1] - b[1]);

  for (const rect of ordered) {
    if (rect[2] < rect[0] || rect[3] < rect[1]) {
      continue;
    }

    let box = rect;

    for (let index = boxes.length - 1; index >= 0; index--) {
      const other = boxes[index];

      if (other && near(box, other)) {
        box = union(box, other);
        boxes.splice(index, 1);
      }
    }

    boxes.push(box);
  }

  const kept: Box[] = [];

  for (const box of [...images, ...boxes].sort((a, b) => area(b) - area(a))) {
    if (
      box[2] - box[0] >= 9 &&
      box[3] - box[1] >= 9 &&
      !kept.some((r) => covers(r, box))
    ) {
      kept.push(box);
    }
  }

  return kept;
}

function near(a: Box, b: Box) {
  return a[0] <= b[2] + 2 && a[2] >= b[0] - 2 && a[1] <= b[3] + 2 && a[3] >= b[1] - 2;
}

function union(a: Box, b: Box): Box {
  return [
    Math.min(a[0], b[0]),
    Math.min(a[1], b[1]),
    Math.max(a[2], b[2]),
    Math.max(a[3], b[3]),
  ];
}

function area(b: Box) {
  return (b[2] - b[0]) * (b[3] - b[1]);
}

function covers(a: Box, b: Box) {
  return (
    a[0] <= b[0] + 0.5 && a[1] <= b[1] + 0.5 && a[2] >= b[2] - 0.5 && a[3] >= b[3] - 0.5
  );
}
