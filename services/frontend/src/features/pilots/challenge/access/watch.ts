import {
  checkSurprise,
  notebook,
  readSurprise,
  type SurpriseChallenge,
  surpriseFor,
} from "@atlas/notebook";

import type { ReadingJourney } from "@/ui/shell/study";
import type { Status } from "./state";

type Claim = () => ReturnType<ReadingJourney["take"]>;

export class CourseWatch {
  private readonly request = new AbortController();
  private busy = false;
  private current: SurpriseChallenge | null = null;

  constructor(
    private readonly course: string,
    private readonly report: (status: Status) => void,
  ) {}

  start(claim: Claim) {
    const observe = notebook.listen(() => {
      if (!this.current) {
        return;
      }

      this.accept(surpriseFor(notebook.read(), this.course));
    });
    void this.enter(claim);

    return () => {
      this.request.abort();
      observe();
    };
  }

  retry = () => {
    void this.enter();
  };

  private async enter(claim?: Claim) {
    if (this.busy || this.request.signal.aborted) {
      return;
    }

    this.busy = true;

    try {
      const saved = await readSurprise(this.course);

      if (this.request.signal.aborted) {
        return;
      }

      const transition = claim?.();

      if (saved || !transition) {
        this.accept(saved);

        return;
      }

      try {
        this.accept(await checkSurprise(this.course, transition, this.request.signal));
      } catch {
        this.accept(await readSurprise(this.course));
      }
    } catch {
      if (!this.request.signal.aborted) {
        this.report({ phase: "error", challenge: null });
      }
    } finally {
      this.busy = false;
    }
  }

  private accept(challenge: SurpriseChallenge | null) {
    if (!this.request.signal.aborted) {
      this.current = challenge;
      this.report({ phase: "ready", challenge });
    }
  }
}
