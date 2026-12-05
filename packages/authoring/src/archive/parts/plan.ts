import { editorFetch, requireSuccess } from "../../client";
import {
  type ArchivePartSection,
  archivePlan,
  invalidPlan,
  sectionQuery,
} from "../format";

type PlanOptions = RequestInit & { types?: readonly ArchivePartSection[] };

export async function planArchive({ types, ...options }: PlanOptions = {}) {
  const sections = types?.slice();
  const query = sectionQuery(sections, "parts");
  const response = await editorFetch(`/export/plan${query}`, {
    ...options,
    method: "GET",
  });

  await requireSuccess(response);

  const payload: unknown = await response.json().catch((error: unknown) => {
    if (error instanceof SyntaxError) {
      return invalidPlan();
    }

    throw error;
  });

  return archivePlan(payload, sections);
}
