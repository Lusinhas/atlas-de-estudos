import type { AssessmentResultDto } from "@atlas/core";
import { notebook, readEntry } from "@atlas/notebook";
import { useMemo, useSyncExternalStore } from "react";

import { masteryId, proof } from "./evidence";

type Progress = {
  status: "loading" | "ready" | "error";
  completed: boolean;
  result?: AssessmentResultDto;
};

const loading: Progress = { status: "loading", completed: false };

export function useLessonProgress(id: string, slug: string) {
  const store = useMemo(() => new LessonProgress(id, slug), [id, slug]);
  const state = useSyncExternalStore(store.listen, store.read, () => loading);

  return { ...state, retry: store.retry };
}

class LessonProgress {
  private state = loading;
  private turn = 0;
  private notify?: () => void;

  constructor(
    private readonly id: string,
    private readonly slug: string,
  ) {}

  read = () => this.state;

  listen = (update: () => void) => {
    this.notify = update;
    const stop = notebook.listen(() => this.refresh());
    this.retry();

    return () => {
      this.turn++;
      this.notify = undefined;
      stop();
    };
  };

  retry = () => {
    const turn = ++this.turn;
    this.publish(loading);

    const reads = [
      readEntry("progress", this.slug),
      readEntry("setting", masteryId(this.id)),
    ];

    Promise.all(reads).then(
      ([lesson, entry]) => {
        if (turn === this.turn) {
          this.publish({
            status: "ready",
            completed: Boolean(lesson),
            result: proof(this.id, entry),
          });
        }
      },
      () => {
        if (turn === this.turn) {
          this.publish({ status: "error", completed: false });
        }
      },
    );
  };

  private refresh() {
    this.turn++;
    const entries = notebook.read();
    const completed = entries.some(
      (entry) => entry.collection === "progress" && entry.recordId === this.slug,
    );
    const evidence = entries.find(
      (entry) =>
        entry.collection === "setting" && entry.recordId === masteryId(this.id),
    );

    this.publish({ status: "ready", completed, result: proof(this.id, evidence) });
  }

  private publish(value: Progress) {
    this.state = value;
    this.notify?.();
  }
}
