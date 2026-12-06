import { type ReactNode, useEffect, useMemo, useState } from "react";
import { openChannel } from "~/features/identity/access";
import { scoped } from "~/features/identity/session/scope";
import { type CourseState, fromRecord } from "~/features/training/attempt/model";
import { TrainingSession } from "~/features/training/attempt/session";
import { ChallengePanel } from "./panel";

export function Guard({
  course,
  lesson,
  children,
}: {
  course: string;
  lesson?: string;
  children: ReactNode;
}) {
  const session = useMemo(() => new TrainingSession(course), [course]);
  const [state, update] = useState<CourseState>(fromRecord);
  useEffect(() => {
    let active = true;
    const key = scoped("atlas.study.previous");
    const last = sessionStorage.getItem(key);
    const ref = document.referrer && new URL(document.referrer);
    const draw = !!(
      lesson &&
      last &&
      last !== lesson &&
      ref &&
      ref.origin === location.origin &&
      /^\/aulas\/[^/]+\/[^/]+\/?$/.test(ref.pathname)
    );

    if (lesson) {
      sessionStorage.setItem(key, lesson);
    } else {
      sessionStorage.removeItem(key);
    }

    const refresh = (tryDraw: boolean) => {
      session
        .enter(tryDraw)
        .then((next) => {
          if (active) {
            update(next);
          }
        })
        .catch(() => {});
    };
    refresh(draw);

    const check = () => refresh(false);
    window.addEventListener("atlas-notebook", check);
    window.addEventListener("focus", check);

    const channel = openChannel(scoped("atlas-study"));
    if (channel) {
      channel.onmessage = check;
    }

    const notify = () => channel?.postMessage("changed");
    window.addEventListener("atlas-notebook", notify);

    return () => {
      active = false;
      window.removeEventListener("atlas-notebook", check);
      window.removeEventListener("atlas-notebook", notify);
      window.removeEventListener("focus", check);
      channel?.close();
    };
  }, [session, lesson]);
  useEffect(() => {
    const remain = state.pauseUntil - Date.now();

    if (remain <= 0) {
      return;
    }

    const timer = window.setTimeout(
      () => update((s) => ({ ...s, pauseUntil: 0 })),
      remain,
    );

    return () => clearTimeout(timer);
  }, [state.pauseUntil]);

  if (state.challenge) {
    return (
      <ChallengePanel update={update} session={session} challenge={state.challenge} />
    );
  }

  if (state.pauseUntil > Date.now()) {
    return (
      <section className="st-paper">
        <h1>Pausa após o treino surpresa</h1>
        <p>
          Retome esta disciplina às{" "}
          {new Date(state.pauseUntil).toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          })}
          .
        </p>
        <a href="/aulas">Voltar à biblioteca</a>
      </section>
    );
  }

  return <>{children}</>;
}
