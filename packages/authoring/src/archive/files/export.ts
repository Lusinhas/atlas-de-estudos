import { editorFetch, requireSuccess } from "../../client";
import { type ArchiveSection, sectionQuery } from "../format";

export async function exportArchive(
  types?: readonly ArchiveSection[],
  options?: RequestInit,
) {
  const query = sectionQuery(types, "legacy");
  const response = await editorFetch("/export" + query, { ...options, method: "GET" });

  return requireSuccess(response);
}
