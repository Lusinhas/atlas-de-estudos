import { expect, test } from "bun:test";
import { orderedArchiveFiles } from "@atlas/authoring";
import { restoreVolumes } from "../../src/pages/editor/archives/importing/queue";
import { specimen } from "../batches";
import { intercept } from "../render/requests";

test("a failed restore resumes at its unfinished file in the original dependency order", async () => {
  const files = orderedArchiveFiles([
    await specimen(2, "assets", `${"a".repeat(32)}-1`),
    await specimen(1, "institutions", `${"a".repeat(32)}-1`),
  ]);
  const imported: string[] = [];
  let position = 0;
  const report = { source: "Atlas", files: 1, created: {}, updated: {}, warnings: [] };
  const options = {
    stopped: () => false,
    start: (name: string) => imported.push(name),
    complete: (done: number) => {
      position = done;
    },
  };
  const fetcher = intercept(async () => {
    if (imported.length === 2) {
      return Response.json({ error: "Falha ao importar." }, { status: 503 });
    }

    return Response.json({ report });
  });

  try {
    await expect(restoreVolumes(files, 0, options)).rejects.toThrow();
    expect(position).toBe(1);

    await restoreVolumes(files, position, options);
    expect(imported).toEqual([
      "atlas-00001-institutions.tar.gz",
      "atlas-00002-assets.tar.gz",
      "atlas-00002-assets.tar.gz",
    ]);
    expect(position).toBe(2);
  } finally {
    fetcher.mockRestore();
  }
});
