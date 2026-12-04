import type { StudyDocument } from "@atlas/db";
import selections from "../../../resources/selections.json";
import { digest } from "../../runtime";

type References = NonNullable<StudyDocument["bankExamples"]>;
const standard = new Map<string, string[]>(Object.entries(selections));

export async function restrictions(key: string | null, review?: References) {
  if (!key || !review?.length) {
    return review;
  }

  const known = standard.get(key);

  if (known?.length && known.includes(await digest(JSON.stringify(review)))) {
    return undefined;
  }

  return review;
}
