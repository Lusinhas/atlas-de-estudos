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
import { LessonTrail } from "./trail";

type Update = Dispatch<SetStateAction<CourseState>>;
type Listener = [event: string, handler: () => void];

export function useCourseState(course: string, lesson?: string) {
  const session = useMemo(() => new TrainingSession(course), [course]);
  const [state, update] = useState<CourseState>(fromRecord);

  useEffect(() => watch(session, update, lesson), [session, lesson]);
  useEffect(() => resume(state.pauseUntil, update), [state.pauseUntil]);

  return { session, state, update };
}

function watch(session: TrainingSession, update: Update, lesson?: string) {
  let active = true;
  const trail = new LessonTrail();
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
  refresh(trail.arrive(session.course, lesson));

  const stop = listen(
    () => refresh(false),
    () => trail.leave(),
  );

  return () => {
    active = false;
    stop();
  };
}

function listen(check: () => void, leave: () => void) {
  const channel = openChannel(scoped("atlas-study"));
  const notify = () => channel?.postMessage("changed");
  const listeners: Listener[] = [
    ["atlas-notebook", check],
    ["focus", check],
    ["atlas-notebook", notify],
    ["pagehide", leave],
  ];

  for (const [event, handler] of listeners) {
    window.addEventListener(event, handler);
  }

  if (channel) {
    channel.onmessage = check;
  }

  return () => {
    for (const [event, handler] of listeners) {
      window.removeEventListener(event, handler);
    }

    channel?.close();
  };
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
