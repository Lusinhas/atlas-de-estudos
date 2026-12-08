import { useEffect, useState } from "react";
import { isComplete, setComplete } from "~/features/notebook/local";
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

    let active = true;
    const settle = (available: boolean, read = false) => {
      if (active) {
        setRead(read);
        setLoaded({ lesson: lesson.slug, available });
      }
    };

    stored(lesson.slug, member).then(
      (read) => settle(true, read),
      () => settle(false),
    );

    return () => {
      active = false;
    };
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
  return member ? isComplete("lesson", slug) : false;
}
