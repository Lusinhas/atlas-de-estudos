import { useEffect, useState } from "react";
import type { Task } from "~/features/home/hint";
import { type Item, recent } from "./items";

export type Counts = Record<Task, number>;

export interface Study {
  items: Item[];
  counts: Counts;
}

export function useStudy() {
  const [study, setStudy] = useState<Study>();

  useEffect(() => {
    let active = true;
    let stop = () => {};

    void import("~/features/sync/records").then(({ followRecords }) => {
      if (active) {
        stop = followRecords(read, setStudy);
      }
    });

    return () => {
      active = false;
      stop();
    };
  }, []);

  return study;
}

async function read(): Promise<Study> {
  const [items, counts] = await Promise.all([recent(), pending()]);

  return { items, counts };
}

async function pending(): Promise<Counts> {
  try {
    const { summary } = await import("~/features/sync/local");

    return await summary();
  } catch {
    return { due: 0, mistakes: 0 };
  }
}
