import { expect, spyOn, test } from "bun:test";
import * as storage from "@atlas/notebook";

import type { Status } from "../../src/pages/pilots/challenge/access/state";
import { CourseWatch } from "../../src/pages/pilots/challenge/access/watch";
import { id, plan } from "./index";

test("an active gate follows replacement, clears on release and leaves free reading alone", async () => {
  const first = {
    id: "9dc91a95-5cab-48df-bbde-c1fc375ef7a0",
    lessonId: id,
    title: "Leitura de uma carta",
    version: plan.version,
    itemIds: plan.items.map((item) => item.id),
    answers: {},
  };
  const second = { ...first, id: "2572481b-1536-452d-8b9a-c84cf99d0361" };
  const read = spyOn(storage, "readSurprise").mockResolvedValue(first);
  const live = spyOn(storage, "surpriseFor").mockReturnValue(second);
  const statuses: Status[] = [];
  const ready = Promise.withResolvers<void>();
  const watch = new CourseWatch("literatura", (status) => {
    statuses.push(status);
    ready.resolve();
  });
  const stop = watch.start(() => undefined);

  try {
    await ready.promise;
    storage.notebook.update(storage.notebook.read());
    expect(statuses.map((state) => state.challenge?.id)).toEqual([first.id, second.id]);

    live.mockReturnValue(null);
    storage.notebook.update(storage.notebook.read());
    expect(statuses.at(-1)).toEqual({ phase: "ready", challenge: null });

    live.mockReturnValue(first);
    storage.notebook.update(storage.notebook.read());
    expect(statuses).toHaveLength(3);
  } finally {
    stop();
    live.mockRestore();
    read.mockRestore();
  }
});
