import { useEffect, useState } from "react";
import {
  isComplete,
  readRecord,
  saveRecord,
  setComplete,
} from "~/features/notebook/local";
import type { Lesson } from "~/features/reading/publication";
import { useMember } from "~/features/study/progress";

export interface Progress {
  ready: boolean;
  member?: boolean;
  unavailable: boolean;
  complete: boolean;
  approved: boolean;
  touched: boolean;
  version: string;
  toggle: () => Promise<void>;
  approve: (version: string) => Promise<boolean>;
}

export function useProgress(lesson: Lesson, path: string): Progress {
  const member = useMember();
  const [loaded, setLoaded] = useState<{ lesson: string; available: boolean }>();
  const [complete, setRead] = useState(false);
  const [touched, setTouched] = useState(false);
  const [approved, setApproved] = useState(false);
  const [version, setVersion] = useState("");

  useEffect(() => {
    if (member === undefined) {
      return;
    }

    let active = true;
    const settle = (available: boolean, read = false) => {
      if (active) {
        setRead(read);
        setLoaded({ lesson: lesson.slug, available });
      }
    };

    reading(lesson.slug, member).then(
      (stored) => settle(true, stored),
      () => settle(false),
    );
    void assessment(lesson.id, member).then((state) => {
      if (active && state) {
        setVersion(state.version);
        setApproved(state.passed);
      }
    });

    return () => {
      active = false;
    };
  }, [lesson.id, lesson.slug, member]);

  async function toggle() {
    await setComplete("lesson", lesson.slug, !complete, lesson.title, path);
    setTouched(true);
    setRead(!complete);
  }

  async function approve(current: string) {
    setVersion(current);

    if (!member) {
      setApproved(true);
      setRead(true);
      return false;
    }

    await saveRecord("setting", `assessment:${lesson.id}`, {
      version: current,
      passed: true,
    });
    setApproved(true);

    return !complete && (await mark());
  }

  async function mark() {
    try {
      await setComplete("lesson", lesson.slug, true, lesson.title, path);
    } catch {
      return false;
    }

    setTouched(true);
    setRead(true);

    return true;
  }

  const current = loaded?.lesson === lesson.slug;

  return {
    ready: !!member && current && !!loaded?.available,
    member,
    unavailable: !!member && current && !loaded?.available,
    complete,
    approved,
    touched,
    version,
    toggle,
    approve,
  };
}

async function reading(slug: string, member: boolean) {
  return member ? isComplete("lesson", slug) : false;
}

async function assessment(id: string, member: boolean) {
  try {
    const response = await fetch(`/api/assessments/${id}`);

    if (!response.ok) {
      return undefined;
    }

    const version: string = (await response.json()).version;
    const stored = member ? await readRecord("setting", `assessment:${id}`) : undefined;

    return { version, passed: stored?.version === version };
  } catch {
    return undefined;
  }
}
