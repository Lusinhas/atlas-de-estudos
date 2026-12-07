import { readRecord, saveRecord } from "~/features/notebook/local";
import { signedIn } from "~/ui/session";
import { enterCourse } from "./draw";
import { finishChallenge } from "./grading";
import { type CourseState, fromRecord } from "./model";

type Change = (state: CourseState) => CourseState | Promise<CourseState>;

export class TrainingSession {
  constructor(readonly course: string) {}

  async read() {
    return fromRecord(await readRecord("setting", `surprise:${this.course}`));
  }

  enter(draw: boolean) {
    return this.change((state) => enterCourse(this.course, state, draw));
  }

  answer(id: string, item: string, choice: string) {
    return this.change((state) => {
      const challenge = state.challenge;

      if (challenge?.id !== id) {
        return state;
      }

      const answers = { ...challenge.answers, [item]: choice };

      return { ...state, challenge: { ...challenge, answers } };
    });
  }

  finish(id: string) {
    return this.change((state) =>
      state.challenge?.id === id ? finishChallenge(state, state.challenge) : state,
    );
  }

  private change(apply: Change) {
    if (!signedIn()) {
      return Promise.resolve(fromRecord());
    }

    const update = async () => {
      const previous = await this.read();
      const next = await apply(previous);

      if (next !== previous) {
        await saveRecord("setting", `surprise:${this.course}`, { ...next });
      }

      return next;
    };

    return navigator.locks
      ? navigator.locks.request(`atlas.surprise.${this.course}`, update)
      : update();
  }
}
