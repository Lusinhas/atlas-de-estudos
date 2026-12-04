import type { StudyDocument } from "@atlas/db";
import records from "../../../resources/adaptations.json";

type Stored = StudyDocument["examples"][number];
type Content = Pick<Stored, "sourceKey" | "prompt" | "method" | "steps" | "answer">;
type Optional = Pick<Stored, "credit" | "situation" | "support" | "answerParts">;
type Supplement = Content & Partial<Optional> & { sourceKey: string; focus: string };

export type Variant = Stored & { focus?: string };

const catalog = new Map<string, Supplement[]>(Object.entries(records));

export function supplements(key: string | null): Variant[] {
  const items = (key && catalog.get(key)) || [];

  return items.map((item) => ({
    board: "",
    year: null,
    number: null,
    support: null,
    credit: null,
    situation: null,
    answerParts: [],
    ...item,
    sourceId: item.sourceKey,
  }));
}
