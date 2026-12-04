import { isRow, type Row } from "../../runtime";
import type { stageAssignments } from "./assignments";

type Curriculum = Awaited<ReturnType<typeof stageAssignments>>;

export function restoreActivities(items: Map<string, Row[]>, sequence: Curriculum) {
  if (!sequence.some((entry) => entry.printed)) {
    return items;
  }

  const existing = new Map<string, string>();
  const result = new Map<string, Row[]>();

  for (const [stage, entries] of items) {
    const activities = entries.filter((item) => keepExercise(item, existing));
    result.set(stage, activities);
  }

  const readings = orderedReadings(sequence, existing);

  for (const [stage, study] of readings) {
    const entries = [...study, ...(result.get(stage) ?? [])];
    result.set(stage, entries);
  }

  for (const [stage, entries] of result) {
    result.set(
      stage,
      entries.map((item, position) => ({ ...item, position })),
    );
  }

  return result;
}

function keepExercise(item: Row, existing: Map<string, string>) {
  if (item.kind !== "lesson" || item.note !== null) {
    return true;
  }

  if (
    isRow(item.lesson) &&
    typeof item.lesson.id === "string" &&
    typeof item.id === "string"
  ) {
    existing.set(item.lesson.id, item.id);
  }

  return false;
}

function orderedReadings(sequence: Curriculum, existing: Map<string, string>) {
  const stages = new Map<string, Row[]>();

  for (const { stage, lesson } of sequence) {
    const activities = stages.get(stage.id) ?? [];

    activities.push({
      id: existing.get(lesson.id) ?? lesson.id,
      kind: "lesson",
      note: null,
      lesson,
      question: null,
      essay: null,
    });
    stages.set(stage.id, activities);
  }

  return stages;
}
