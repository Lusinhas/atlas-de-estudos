import { expect, test } from "bun:test";
import { BatchDownload } from "../../src/pages/editor/archives/batches/build";
import { part } from "../archives";
import { intercept } from "../render/requests";

test("retrying a batch reuses every verified member before the failure", async () => {
  const calls: string[] = [];
  const second = {
    ...part,
    number: 2,
    filename: "atlas-00002-assets.tar.gz",
    url: "/api/admin/export/part?n=2",
  };
  const group = new BatchDownload([part, second]);
  const gzip = new Uint8Array(Bun.gzipSync(new Uint8Array(part.bytes).fill(75)));
  const fetcher = intercept(async (input) => {
    const url = String(input);
    calls.push(url);

    return calls.length === 2
      ? new Response(null, { status: 502 })
      : new Response(gzip, { headers: { "content-type": "application/gzip" } });
  });
  const signal = new AbortController().signal;

  try {
    await expect(group.prepare(signal, () => {})).rejects.toThrow();
    const file = await group.prepare(signal, () => {});

    expect(file.type).toBe("application/x-tar");
    expect(calls).toEqual([part.url, second.url, second.url]);
  } finally {
    fetcher.mockRestore();
  }
});
