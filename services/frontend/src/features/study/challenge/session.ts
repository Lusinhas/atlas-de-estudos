import { listRecords, readRecord, saveRecord } from "~/features/notebook/local";
import {
  accumulate,
  type Candidate,
  type CourseState,
  fromRecord,
  type Quiz,
} from "./model";

export class TrainingSession {
  constructor(private course: string) {}

  async read() {
    return fromRecord(await readRecord("setting", `surprise:${this.course}`));
  }

  private async write(state: CourseState) {
    await saveRecord("setting", `surprise:${this.course}`, { ...state });
    return state;
  }

  private lock<T>(work: () => Promise<T>) {
    return navigator.locks
      ? navigator.locks.request(`atlas.surprise.${this.course}`, work)
      : work();
  }

  async enter(draw: boolean) {
    return this.lock(async () => {
      const state = await this.read();
      const progress = await listRecords("progress");
      const completed = new Set(
        progress
          .filter((p) => p.value.completed !== false)
          .flatMap((p) => [
            p.id.replace(/^lesson:/, ""),
            String(p.value.lessonId ?? ""),
          ]),
      );
      const active = state.challenge;
      if (active && !completed.has(active.slug) && !completed.has(active.lessonId)) {
        return this.write({ ...state, challenge: null });
      }
      if (!draw || active || state.pauseUntil > Date.now() || !completed.size) {
        return state;
      }
      const response = await fetch(
        `/api/surprise-training/${encodeURIComponent(this.course)}`,
      );
      if (!response.ok) {
        return state;
      }
      const candidates = (await response.json()).items as Candidate[];
      const pool = candidates.filter(
        (c) => completed.has(c.lessonId) || completed.has(c.slug),
      );
      if (!pool.length) {
        return state;
      }
      const next = accumulate(state, pool);
      if (Math.random() >= state.chance) {
        return this.write(next);
      }
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const test = await fetch(`/api/assessments/${encodeURIComponent(pick.lessonId)}`);
      if (!test.ok) {
        return this.write(next);
      }
      const quiz: Quiz = await test.json();
      if (quiz.items?.length !== 3) {
        return this.write(next);
      }
      return this.write({
        ...next,
        chance: 0.01,
        challenge: {
          ...pick,
          id: crypto.randomUUID(),
          quiz,
          answers: {},
        },
      });
    });
  }

  async answer(id: string, item: string, choice: string) {
    return this.lock(async () => {
      const state = await this.read();
      if (state.challenge?.id !== id) {
        return state;
      }
      const challenge = state.challenge;
      return this.write({
        ...state,
        challenge: { ...challenge, answers: { ...challenge.answers, [item]: choice } },
      });
    });
  }

  async finish(id: string) {
    return this.lock(async () => {
      const state = await this.read();
      const challenge = state.challenge;
      if (challenge?.id !== id) {
        return state;
      }
      const path = `/api/assessments/${encodeURIComponent(challenge.lessonId)}`;
      const response = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          version: challenge.quiz.version,
          answers: challenge.quiz.items.map((item) => ({
            id: item.id,
            choice: challenge.answers[item.id],
          })),
        }),
      });
      if (response.status === 409) {
        const replacement = await fetch(path);
        if (replacement.ok) {
          return this.write({
            ...state,
            challenge: {
              ...challenge,
              quiz: await replacement.json(),
              answers: {},
            },
          });
        }
      }
      if (!response.ok) {
        throw new Error("Não foi possível corrigir. Tente novamente.");
      }
      const score = await response.json();
      if (!score.passed) {
        throw new Error(
          `${score.correct} de 3 acertos. Revise as alternativas e tente novamente.`,
        );
      }
      const minutes = 20 + Math.floor(Math.random() * 26);
      return this.write({
        ...state,
        challenge: null,
        pauseUntil: Date.now() + minutes * 60000,
      });
    });
  }
}
