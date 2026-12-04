import type { Row } from "../../runtime";
import { restoreGrid } from "../grids";
import { questionReading } from "../grouping";
import { ParagraphReading } from "./reader";

export { ParagraphReading } from "./reader";

export async function printedQuestion(source: unknown, raw: Row, options: Row[]) {
  const grid = await restoreGrid(source, questionReading(raw), options);
  const reading = ParagraphReading.forSource(source);

  if (!reading) {
    return grid;
  }

  const [material, choices] = await Promise.all([
    reading.document(grid.material),
    Promise.all(grid.choices.map((choice) => reading.document(choice))),
  ]);

  return { material, choices };
}
