import type { TTF } from "fonteditor-core";

function midpoint(a: TTF.Point, b: TTF.Point) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, onCurve: true };
}

export function outline(points: TTF.Contour) {
  const first = points[0];
  const last = points[points.length - 1];
  const start = first.onCurve ? first : last.onCurve ? last : midpoint(first, last);
  const path = [`M${start.x} ${start.y}`];
  let control: TTF.Point | undefined;

  for (const point of [...points, start]) {
    if (control) {
      const end = point.onCurve ? point : midpoint(control, point);
      path.push(`Q${control.x} ${control.y} ${end.x} ${end.y}`);
    } else if (point.onCurve) {
      path.push(`L${point.x} ${point.y}`);
    }

    control = point.onCurve ? undefined : point;
  }

  return `${path.join(" ")}Z`;
}
