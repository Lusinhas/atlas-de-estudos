import { useEffect, useState } from "react";
import { followRecords, listRecords } from "~/features/notebook/local";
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
