import { useEffect, useState } from "react";
import { followRecords, listRecords } from "~/features/sync/local";
import { signedIn } from "~/ui/session";
import { useMember } from "./access";

export async function completedLessons() {
  if (!signedIn()) {
    return new Set<string>();
  }

  const rows = await listRecords("progress");
  const done = new Set<string>();

  for (const { id, value } of rows) {
    if (value.completed === false) {
      continue;
    }

    done.add(id.replace(/^lesson:/, ""));
    done.add(String(value.lessonId ?? ""));
  }

  done.delete("");

  return done;
}

export function useCompletedLessons() {
  const member = useMember();
  const [done, setDone] = useState<Set<string>>();

  useEffect(() => {
    if (member === undefined) {
      return;
    }

    if (!member) {
      setDone(new Set());
      return;
    }

    setDone(undefined);

    return followRecords(
      () => completedLessons().catch(() => new Set<string>()),
      setDone,
    );
  }, [member]);

  return done;
}

export function LessonProgress() {
  const completed = useCompletedLessons();

  useEffect(() => {
    const list = document.querySelector(".st-results .st-rows");

    if (!list) {
      return;
    }

    const mark = () => {
      for (const row of list.querySelectorAll<HTMLElement>("[data-lesson-slug]")) {
        const slug = row.dataset.lessonSlug ?? "";

        row.toggleAttribute("data-done", !!completed?.has(slug));
      }
    };

    mark();

    if (!completed?.size) {
      return;
    }

    const changes = new MutationObserver(mark);

    changes.observe(list, { childList: true, subtree: true });

    return () => changes.disconnect();
  }, [completed]);

  return null;
}
