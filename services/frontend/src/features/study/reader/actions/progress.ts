import { useEffect, useState } from "react";
import {
  isComplete,
  readRecord,
  saveRecord,
  setComplete,
} from "~/features/notebook/local";
import type { Lesson } from "~/features/study/reader/publication";

export interface Progress {
  complete: boolean;
  approved: boolean;
  version: string;
  toggle: () => Promise<void>;
  approve: (version: string) => Promise<void>;
}

export function useProgress(lesson: Lesson, path: string): Progress {
  const [complete, setRead] = useState(false);
  const [approved, setApproved] = useState(false);
  const [version, setVersion] = useState("");
  useEffect(() => {
    let active = true;
    isComplete("lesson", lesson.slug).then((v) => {
      if (active) {
        setRead(v);
      }
    });
    fetch(`/api/assessments/${lesson.id}`)
      .then(async (r) => {
        if (!r.ok) {
          return;
        }

        const v = (await r.json()).version;
        const passed =
          (await readRecord("setting", `assessment:${lesson.id}`))?.version === v;

        if (active) {
          setVersion(v);
          setApproved(passed);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [lesson.id, lesson.slug]);
  async function toggle() {
    await setComplete("lesson", lesson.slug, !complete, lesson.title, path);
    setRead(!complete);
  }

  async function approve(current: string) {
    await saveRecord("setting", `assessment:${lesson.id}`, {
      version: current,
      passed: true,
    });
    setVersion(current);
    setApproved(true);
  }

  return { complete, approved, version, toggle, approve };
}
