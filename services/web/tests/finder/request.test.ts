import { expect, test } from "bun:test";

import { queueSearch, type Resolution } from "../../src/shell/search/catalog";
import { intercept } from "../render/requests";
import { catalog } from "./index";

test("debouncing cancels an unstarted request and ignores a late response", async () => {
  const pending = Promise.withResolvers<Response>();
  const started = Promise.withResolvers<AbortSignal>();
  const updates: Resolution[] = [];
  const fetcher = intercept(async (url, init) => {
    expect(String(url)).toBe("/api/busca?busca=escala&limite=3");
    started.resolve(init?.signal as AbortSignal);

    return pending.promise;
  });

  try {
    const skip = queueSearch("esca", (next) => updates.push(next));
    skip();

    const cancel = queueSearch("escala", (next) => updates.push(next), fetch, 0);
    const signal = await started.promise;
    cancel();
    pending.resolve(Response.json(catalog));
    await Bun.sleep(1);

    expect(signal.aborted).toBe(true);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(updates).toEqual([]);
  } finally {
    fetcher.mockRestore();
  }
});

test("the completed request publishes validated results and handles an error", async () => {
  const fetcher = intercept(async () => Response.json(catalog));

  try {
    const first = Promise.withResolvers<Resolution>();
    queueSearch("escala", first.resolve, fetch, 0);

    const result = await first.promise;
    expect(result.status).toBe("ready");
    expect(result.items).toHaveLength(3);

    fetcher.mockResolvedValueOnce(Response.json({ message: "Unexpected payload" }));

    const second = Promise.withResolvers<Resolution>();
    queueSearch("escala", second.resolve, fetch, 0);

    expect(await second.promise).toEqual({
      term: "escala",
      status: "error",
      items: [],
    });
  } finally {
    fetcher.mockRestore();
  }
});
