import { useEffect, useState } from "react";
import { followRecords, isComplete, setComplete } from "~/features/notebook/local";
import type { Lesson } from "~/features/reading/publication";

interface Loaded {
  lesson: string;
  available: boolean;
}

export function useReading(lesson: Lesson, path: string, member?: boolean) {
  const [loaded, setLoaded] = useState<Loaded>();
  const [complete, setRead] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (member === undefined) {
      return;
    }

    return followRecords(
      () => stored(lesson.slug, member),
      ({ available, read }) => {
        setRead(read);
        setLoaded({ lesson: lesson.slug, available });
      },
    );
  }, [lesson.slug, member]);

  async function save(next: boolean) {
    await setComplete("lesson", lesson.slug, next, lesson.title, path);
    setTouched(true);
    setRead(next);
  }

  const current = loaded?.lesson === lesson.slug;

  return {
    ready: !!member && current && !!loaded?.available,
    unavailable: !!member && current && !loaded?.available,
    complete,
    touched,
    save,
    visit: () => setRead(true),
  };
}

async function stored(slug: string, member: boolean) {
  try {
    const read = member ? await isComplete("lesson", slug) : false;

    return { available: true, read };
  } catch {
    return { available: false, read: false };
  }
}
