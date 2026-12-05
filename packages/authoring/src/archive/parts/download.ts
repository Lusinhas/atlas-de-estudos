import { editorFetch, requireSuccess } from "../../client";
import { type ArchivePart, archivePart } from "../format";

export async function downloadPart(part: ArchivePart, options?: RequestInit) {
  const { url } = archivePart(part);
  const path = url.slice("/api/admin".length);
  const response = await editorFetch(path, { ...options, method: "GET" });

  await requireSuccess(response);

  const mime = response.headers
    .get("content-type")
    ?.split(";")[0]
    ?.trim()
    .toLowerCase();

  if (response.status !== 200 || !response.body || mime !== "application/gzip") {
    void response.body?.cancel().catch(() => undefined);
    throw new TypeError("A parte recebida é inválida. Tente baixá-la novamente.");
  }

  return response;
}
