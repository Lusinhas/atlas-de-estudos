import { adminImportReportDtoSchema } from "@atlas/core";
import { mutateEditor } from "../../client";
import { validateArchiveFile } from "./size";

export async function importArchive(file: File, options?: RequestInit) {
  validateArchiveFile(file);

  const form = new FormData();
  form.set("file", file, file.name);

  const response = await mutateEditor("/import", "POST", form, options);

  return adminImportReportDtoSchema.parse(await response.json()).report;
}
