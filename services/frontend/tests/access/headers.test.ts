import { expect, test } from "bun:test";
import { credentials, publicRequest } from "~/application/access";

const jar = [
  "atlas_student_session=aluno",
  "atlas_admin_session=equipe",
  "atlas_admin_csrf=token",
  "atlas_bookmark=marca",
  "atlas_theme=dark",
  "outro=valor",
].join("; ");

test("forwards only the student session and the bookmark outside admin", () => {
  expect(credentials("/api/lessons", jar)).toBe(
    "atlas_student_session=aluno; atlas_bookmark=marca",
  );
});

test("adds the staff session and csrf cookies on admin paths", () => {
  expect(credentials("/api/admin/questions", jar)).toBe(
    [
      "atlas_student_session=aluno",
      "atlas_admin_session=equipe",
      "atlas_admin_csrf=token",
      "atlas_bookmark=marca",
    ].join("; "),
  );
});

test("drops cookies that only look like the allowed names", () => {
  const forged = "xatlas_bookmark=1; atlas_bookmarks=2; atlas_admin_session=3";

  expect(credentials("/api/notebook/changes", forged)).toBe("");
  expect(credentials("/api/lessons", null)).toBe("");
});

test("rewrites the proxied request without the other cookies", () => {
  const request = new Request("https://atlas.test/api/lessons", {
    headers: { cookie: jar },
  });

  const proxied = publicRequest(request, "/api/lessons");

  expect(proxied.headers.get("cookie")).toBe(
    "atlas_student_session=aluno; atlas_bookmark=marca",
  );
});
