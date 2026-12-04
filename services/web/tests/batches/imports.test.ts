import { expect, test } from "bun:test";

import { restoreVolumes } from "../../src/pages/editor/archives/importing/queue";
import { intercept } from "../render/requests";
import { specimen } from "./index";

test("a mixed referral or a renamed part is rejected before the first POST", async () => {
  const a = await specimen(1, "assets", `${"a".repeat(32)}-1`);
  const b = await specimen(2, "questions", `${"a".repeat(32)}-2`);
  const fetcher = intercept(async () => new Response(null, { status: 500 }));
  const events = { stopped: () => false, start: () => {}, complete: () => {} };

  try {
    await expect(restoreVolumes([a, b], 0, events)).rejects.toThrow("revisão");
    await expect(restoreVolumes([new File([a], b.name)], 0, events)).rejects.toThrow(
      "nome",
    );
    expect(fetcher).not.toHaveBeenCalled();
  } finally {
    fetcher.mockRestore();
  }
});
