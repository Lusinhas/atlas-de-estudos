import { expect, test } from "bun:test";
import { strToU8, zipSync } from "fflate";
import { ImportBatch } from "~/features/admin/package/upload";

test("resumes a numbered ZIP at the interrupted volume", async () => {
  const packed = zipSync({
    "atlas-001-exams.tar.gz": strToU8("first"),
    "atlas-002-questions.tar.gz": strToU8("second"),
  });
  const files = [new File([new Uint8Array(packed)], "volumes.zip")];
  const batch = new ImportBatch();
  await batch.prepare(files);

  const sent: string[] = [];

  await expect(
    batch.resume(
      async (file) => {
        sent.push(await file.text());

        if (sent.length === 2) {
          throw new Error("interrupted");
        }
      },
      () => {},
    ),
  ).rejects.toThrow("atlas-002-questions.tar.gz: interrupted");
  expect(batch.completed).toBe(1);

  await batch.resume(
    async (file) => {
      sent.push(await file.text());
    },
    () => {},
  );

  expect(sent).toEqual(["first", "second", "second"]);
  expect(batch.completed).toBe(2);
});
