import type { Lesson } from "~/features/reading/publication";
import { useMember } from "~/features/study/progress";
import { useAssessment } from "./assessment";
import { useReading } from "./reading";

export interface Progress {
  ready: boolean;
  member?: boolean;
  unavailable: boolean;
  complete: boolean;
  approved: boolean;
  touched: boolean;
  version: string;
  missing: boolean;
  toggle: () => Promise<void>;
  approve: (version: string) => Promise<boolean>;
}

type Reading = ReturnType<typeof useReading>;

export function useProgress(lesson: Lesson, path: string): Progress {
  const member = useMember();
  const reading = useReading(lesson, path, member);
  const assessment = useAssessment(lesson.id, member);

  async function approve(current: string) {
    await assessment.pass(current, !!member);

    if (!member) {
      reading.visit();
      return false;
    }

    return !reading.complete && (await mark(reading));
  }

  return {
    ready: reading.ready,
    member,
    unavailable: reading.unavailable,
    complete: reading.complete,
    approved: assessment.approved,
    touched: reading.touched,
    version: assessment.version,
    missing: assessment.missing,
    toggle: () => reading.save(!reading.complete),
    approve,
  };
}

export function waiting({ member, ready, unavailable }: Progress) {
  return member !== false && !ready && !unavailable;
}

async function mark(reading: Reading) {
  try {
    await reading.save(true);
  } catch {
    return false;
  }

  return true;
}
