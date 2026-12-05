import type { LessonDetailDto } from "@atlas/core";
import { useState } from "react";

import { lessonPath, readingNoun } from "@/application/data";
import { removeEntry, writeEntry } from "@/application/data/notebook";
import { Button } from "@/ui";
import { CompletionControl } from "./control";

type Props = Pick<LessonDetailDto, "lesson"> & {
  completed: boolean;
  status: "loading" | "ready" | "error";
  retry(): void;
};

export function Completion({ lesson, completed, status, retry }: Props) {
  const href = lessonPath(lesson);
  const noun = readingNoun(lesson.course.slug);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function toggle() {
    setBusy(true);

    try {
      if (completed) {
        await removeEntry("progress", lesson.slug);
      } else {
        await writeEntry({
          collection: "progress",
          recordId: lesson.slug,
          value: {
            completedAt: new Date().toISOString(),
            lessonId: lesson.id,
            courseSlug: lesson.course.slug,
            title: lesson.title,
            subject: lesson.course.title,
            href,
          },
        });
      }

      setMessage("");

      return true;
    } catch {
      setMessage("Não foi possível registrar a leitura.");

      return false;
    } finally {
      setBusy(false);
    }
  }

  if (status === "error") {
    return (
      <Button variant="light" onClick={retry}>
        Tentar carregar o progresso
      </Button>
    );
  }

  return (
    <>
      <CompletionControl
        key={lesson.id}
        noun={noun}
        completed={completed}
        loading={status !== "ready"}
        busy={busy}
        toggle={toggle}
      />
      <small role="status">{message}</small>
    </>
  );
}
