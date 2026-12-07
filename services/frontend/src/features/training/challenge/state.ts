import {
  type Dispatch,
  type SetStateAction,
  useEffect,
  useMemo,
  useState,
} from "react";
import { openChannel } from "~/features/identity/access";
import { scoped } from "~/features/identity/session/scope";
import { type CourseState, fromRecord } from "~/features/training/attempt/model";
import { TrainingSession } from "~/features/training/attempt/session";

type Update = Dispatch<SetStateAction<CourseState>>;

export function useCourseState(course: string, lesson?: string) {
  const session = useMemo(() => new TrainingSession(course), [course]);
  const [state, update] = useState<CourseState>(fromRecord);

  useEffect(() => watch(session, update, lesson), [session, lesson]);
  useEffect(() => resume(state.pauseUntil, update), [state.pauseUntil]);

  return { session, state, update };
}

function watch(session: TrainingSession, update: Update, lesson?: string) {
  let active = true;
  const refresh = (draw: boolean) => {
    session
      .enter(draw)
      .then((next) => {
        if (active) {
          update(next);
        }
      })
      .catch(() => {});
  };
  refresh(drawn(lesson));

  const check = () => refresh(false);
  const channel = openChannel(scoped("atlas-study"));
  const notify = () => channel?.postMessage("changed");
  window.addEventListener("atlas-notebook", check);
  window.addEventListener("focus", check);
  window.addEventListener("atlas-notebook", notify);
  if (channel) {
    channel.onmessage = check;
  }

  return () => {
    active = false;
    window.removeEventListener("atlas-notebook", check);
    window.removeEventListener("atlas-notebook", notify);
    window.removeEventListener("focus", check);
    channel?.close();
  };
}

function drawn(lesson?: string) {
  const key = scoped("atlas.study.previous");
  const last = sessionStorage.getItem(key);
  const source = document.referrer && new URL(document.referrer);
  const reading =
    !!source &&
    source.origin === location.origin &&
    /^\/aulas\/[^/]+\/[^/]+\/?$/.test(source.pathname);

  if (lesson) {
    sessionStorage.setItem(key, lesson);
  } else {
    sessionStorage.removeItem(key);
  }

  return !!(lesson && last && last !== lesson && reading);
}

function resume(until: number, update: Update) {
  const remain = until - Date.now();

  if (remain <= 0) {
    return;
  }

  const timer = window.setTimeout(
    () => update((s) => ({ ...s, pauseUntil: 0 })),
    remain,
  );

  return () => clearTimeout(timer);
}
