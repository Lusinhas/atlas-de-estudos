import type { ReactNode } from "react";
import { useCourseState } from "~/features/training/surprise";
import type { CrumbStep } from "~/ui/page";
import { ChallengePanel } from "./panel";
import { Pause } from "./pause";

interface Props {
  course: string;
  lesson?: string;
  trail: CrumbStep[];
  children: ReactNode;
}

export function Guard({ course, lesson, trail, children }: Props) {
  const { session, state, update } = useCourseState(course, lesson);

  if (state.challenge) {
    return (
      <ChallengePanel
        update={update}
        session={session}
        challenge={state.challenge}
        trail={trail}
      />
    );
  }

  if (state.pauseUntil > Date.now()) {
    return <Pause until={state.pauseUntil} trail={trail} />;
  }

  return <>{children}</>;
}
