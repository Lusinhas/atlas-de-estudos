import { expect, test } from "@playwright/test";

import { editorialSession } from "../admin/session.ts";

const full =
  "UEsDBBQAAAAIAPoxhV2mO2eUUAAAAGEAAAAPAAAALi9tYW5pZmVzdC5qc29uTYs5DoAwDAS/ErnmEC2/sSIHGYKDYkMT5e+Yjm5nRtsglXqiwRoALaOOF8YDN4IhwENVuYi3xSlxJvXdgEWN7TZvn4BYxEhs/vtpV3/2/gJQSwMEFAAAAAgA+jGFXQAAAAACAAAAAAAAAAgAAABjb250ZW50LwMAUEsDBBQAAAAAAPoxhV1zcAu/VwAAAFcAAAAZAAAAY29udGVudC9pbnN0aXR1dGlvbnMuanNvblt7InNsdWciOiAibGVnYWRvLWJyb3dzZXIiLCAibmFtZSI6ICJJbnN0aXR1aVx1MDBlN1x1MDBlM28gbGVnYWRhIiwgInNob3J0TmFtZSI6ICJJTCJ9XVBLAQIUAxQAAAAIAPoxhV2mO2eUUAAAAGEAAAAPAAAAAAAAAAAAAACAAQAAAAAuL21hbmlmZXN0Lmpzb25QSwECFAMUAAAACAD6MYVdAAAAAAIAAAAAAAAACAAAAAAAAAAAABAA/UF9AAAAY29udGVudC9QSwECFAMUAAAAAAD6MYVdc3ALv1cAAABXAAAAGQAAAAAAAAAAAAAAgAGlAAAAY29udGVudC9pbnN0aXR1dGlvbnMuanNvblBLBQYAAAAAAwADALoAAAAzAQAAAAA=";
const lessonEdits =
  "UEsDBBQAAAAIAPoxhV27yfaNWgAAAHMAAAAPAAAALi9tYW5pZmVzdC5qc29uTYs7EoAgDESvwqT2M7T2HiSD4EQRHBJtGO5u6Ox29+2rEHK5UGAxgBKRxxvdibuHwcDrC1NOyqy2QNGz5gqUWEgeUdYHcDmJTzL/9+lgNZt6amlcN5J+tu0DUEsDBBQAAAAIAPoxhV0AAAAAAgAAAAAAAAAIAAAAY29udGVudC8DAFBLAwQUAAAAAAD6MYVdc3ALv1cAAABXAAAAGQAAAGNvbnRlbnQvaW5zdGl0dXRpb25zLmpzb25beyJzbHVnIjogImxlZ2Fkby1icm93c2VyIiwgIm5hbWUiOiAiSW5zdGl0dWlcdTAwZTdcdTAwZTNvIGxlZ2FkYSIsICJzaG9ydE5hbWUiOiAiSUwifV1QSwECFAMUAAAACAD6MYVdu8n2jVoAAABzAAAADwAAAAAAAAAAAAAAgAEAAAAALi9tYW5pZmVzdC5qc29uUEsBAhQDFAAAAAgA+jGFXQAAAAACAAAAAAAAAAgAAAAAAAAAAAAQAP1BhwAAAGNvbnRlbnQvUEsBAhQDFAAAAAAA+jGFXXNwC79XAAAAVwAAABkAAAAAAAAAAAAAAIABrwAAAGNvbnRlbnQvaW5zdGl0dXRpb25zLmpzb25QSwUGAAAAAAMAAwC6AAAAPQEAAAAA";

function fixture(content: string) {
  return {
    name: "catalogo-legado.zip",
    mimeType: "application/zip",
    buffer: Buffer.from(content, "base64"),
  };
}

test("imports full legacy catalog ZIPs and rejects lesson-edit patches", async ({
  page,
}) => {
  await editorialSession(page);
  await page.goto("/admin/importar");
  const input = page.getByLabel("Arquivo do acervo");
  const submit = page.getByRole("button", { name: "Importar acervo" });

  await test.step("rejects lesson edits before submitting the archive", async () => {
    await input.setInputFiles(fixture(lessonEdits));
    await expect(page.getByRole("status")).toHaveText(
      "Este ZIP contém revisões de aulas de um formato anterior.",
    );
    await expect(submit).toBeDisabled();
  });

  await test.step("imports a complete package through the native endpoint", async () => {
    await input.setInputFiles(fixture(full));
    const response = page.waitForResponse(
      (result) =>
        new URL(result.url()).pathname === "/api/admin/import" &&
        result.request().method() === "POST",
    );

    await submit.click();
    expect((await response).status()).toBe(200);
    const institutions = await page.request.get("/api/institutions");
    expect((await institutions.json()).items).toEqual(
      expect.arrayContaining([expect.objectContaining({ slug: "legado-browser" })]),
    );
  });
});
