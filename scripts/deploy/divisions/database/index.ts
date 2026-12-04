import type { Division } from "../catalog";
import { lessonStatements } from "./lessons";
import { membership } from "./order";
import { revisedPassages } from "./passages";

export function divisionStatements(catalog: Division[]) {
  return catalog.flatMap((division) => [
    ...division.parts.flatMap(revisedPassages),
    ...lessonStatements(division),
    ...membership(division),
  ]);
}
