import { useEffect, useState } from "react";
import { listRecords } from "~/features/notebook/local";
import { signedIn } from "~/ui/session";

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
  const [done, setDone] = useState<Set<string>>();

  useEffect(() => {
    let active = true;
    const refresh = () => {
      completedLessons()
        .then((next) => active && setDone(next))
        .catch(() => active && setDone(new Set()));
    };

    refresh();
    window.addEventListener("atlas-notebook", refresh);
    window.addEventListener("atlas-session", refresh);

    return () => {
      active = false;
      window.removeEventListener("atlas-notebook", refresh);
      window.removeEventListener("atlas-session", refresh);
    };
  }, []);

  return done;
}
