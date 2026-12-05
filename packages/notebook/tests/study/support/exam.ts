import { writeEntry } from "../../../src";
import { intercept } from "../../support";

export class Exam {
  readonly lessonId = crypto.randomUUID();
  readonly other = crypto.randomUUID();
  readonly change = { fromLessonId: this.lessonId, toLessonId: this.other };
  readonly items = ["1", "2", "3"].map((id) => ({
    id,
    prompt: `Questão ${id}`,
    choices: ["Sim", "Não"],
  }));
  readonly course = "fisica";
  readonly endpoint = `/api/assessments/${this.lessonId}`;
  version = "v1";
  available = true;
  response?: () => Response | Promise<Response>;
  calls: string[] = [];
  passed = false;
  alternate = false;

  complete(lessonId: string = this.lessonId, recordId = "luz") {
    return writeEntry({
      collection: "progress",
      recordId,
      value: {
        completedAt: new Date().toISOString(),
        lessonId,
        courseSlug: this.course,
        href: `/aulas/${this.course}/${recordId}`,
      },
    });
  }

  connect() {
    intercept(async (request) => {
      const path = new URL(request.url).pathname;
      this.calls.push(path);

      if (path === "/api/surprise-training/fisica") {
        return {
          items: [
            {
              lessonId: this.other,
              title: "Calor",
              slug: "calor",
              urlSlug: "calor",
            },
            {
              lessonId: this.lessonId,
              title: "Luz",
              slug: "luz",
              urlSlug: "luz",
            },
          ],
        };
      }

      if (path !== this.endpoint) {
        throw new Error("O treino selecionou uma aula não vista.");
      }

      if (!this.available) {
        return Response.json(
          {
            error: {
              code: "NO_ASSESSMENT",
              message: "Aferição indisponível.",
              requestId: "fixture",
            },
          },
          { status: 404 },
        );
      }

      const identity = { lessonId: this.lessonId, version: this.version };

      if (request.method === "GET") {
        return this.response?.() ?? { ...identity, items: this.items };
      }

      const payload = await request.json();

      if (payload.version !== this.version) {
        return new Response(null, { status: 409 });
      }

      const items = this.items.map(({ id }) =>
        this.passed ? { id, correct: true, answer: "A" } : { id, correct: false },
      );

      return {
        ...identity,
        lessonId: this.alternate ? this.other : this.lessonId,
        total: 3,
        correct: this.passed ? 3 : 0,
        passed: this.passed,
        items,
      };
    });
  }

  submission() {
    return {
      version: this.version,
      answers: this.items.map(({ id }) => ({ id, choice: "A" as const })),
    };
  }
}
