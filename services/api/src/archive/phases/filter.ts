import { type Filter, values } from "../../runtime";
import { phaseLabel } from "./label";

export function filterPhases(filter: Filter, query: URLSearchParams) {
  const phases = values(query, "fases");

  if (!phases.length) {
    return;
  }

  const raw = query.getAll("fases").map((name) => name.trim());
  const input = JSON.stringify([...new Set([...phases, ...raw])]);
  const choices = "SELECT value FROM json_each(?)";

  filter.add(
    `e.id IN (SELECT e.id FROM exams e JOIN institutions i ON i.id=e.institution_id
      WHERE e.phase IN (${choices}) OR ${phaseLabel} IN (${choices}))`,
    input,
    input,
  );
}
