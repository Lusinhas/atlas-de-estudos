import type { ReactNode } from "react";
import { useCourseState } from "~/features/training/surprise";
import { ChallengePanel } from "./panel";
import { Pause } from "./pause";

export type Origin = [label: string, href: string];

interface Props {
  course: string;
  lesson?: string;
  section: Origin;
  children: ReactNode;
}

export function Guard({ course, lesson, section, children }: Props) {
  const { session, state, update } = useCourseState(course, lesson);

  if (state.challenge) {
    return (
      <ChallengePanel
        update={update}
        session={session}
        challenge={state.challenge}
        section={section}
      />
    );
  }

  if (state.pauseUntil > Date.now()) {
    return <Pause until={state.pauseUntil} section={section} />;
  }

  return <>{children}</>;
}
