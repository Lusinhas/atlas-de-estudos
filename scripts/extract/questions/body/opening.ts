import type { Line } from "../../model";
import { letter } from "./markers";

export function opening(lines: Line[]) {
  const marks = lines.flatMap((line, index) => {
    const marker = letter(line);

    return marker ? [{ index, marker }] : [];
  });

  for (let i = marks.length - 2; i >= 0; i--) {
    const start = marks[i];

    if (
      start?.marker.letter === "A" &&
      marks.slice(i).every((item, j) => item.marker.letter.charCodeAt(0) === 65 + j)
    ) {
      return start.index;
    }
  }

  return marks[0]?.index ?? lines.length;
}
