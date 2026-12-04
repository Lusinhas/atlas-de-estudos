import { assets } from "../../media";
import type { Row } from "../../runtime";
import { QuestionFigures } from "./figures";

export async function questionMedia(
  db: D1Database,
  exam: unknown,
  printed: { material: Row; choices: Row[] },
  stored: Row | null = null,
) {
  const fetched = await assets(db, printed.material, stored, printed.choices);
  const figures = QuestionFigures.forExam(exam);
  const attached = figures ? fetched.map((item) => figures.asset(item)) : fetched;
  const byId = new Map(attached.map((item) => [item.id, item]));
  type Choice = Row & { asset: (typeof attached)[number] | null };
  const choices = printed.choices.map(
    ({ assetId, ...item }): Choice => ({
      ...(figures ? figures.document(item) : item),
      asset: typeof assetId === "string" ? (byId.get(assetId) ?? null) : null,
    }),
  );

  return {
    material: figures?.document(printed.material) ?? printed.material,
    solution: figures && stored ? figures.document(stored) : stored,
    assets: attached,
    choices,
  };
}
