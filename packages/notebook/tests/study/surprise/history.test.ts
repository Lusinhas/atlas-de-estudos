import { expect, test } from "bun:test";
import { checkSurprise, writeEntry } from "../../../src";
import { intercept } from "../../support";
import { Exam, studyScope } from "../support";

const scope = studyScope();

test.each([
  ["luz", { href: "/aulas/fisica/luz" }],
  ["fisica--luz", {}],
  ["sub--fisica--luz", {}],
] as const)(
  "conclusão histórica %s mantém sua disciplina",
  async (recordId, details) => {
    const exam = new Exam();
    exam.connect();
    scope.random(0);
    await writeEntry({
      collection: "progress",
      recordId,
      value: { completedAt: new Date().toISOString(), ...details },
    });

    expect((await checkSurprise(exam.course, exam.change))?.lessonId).toBe(
      exam.lessonId,
    );
  },
);

test.each([0, 1])(
  "qualquer uma das duas aulas concluídas pode sair no sorteio %i",
  async (position) => {
    const courses = [crypto.randomUUID(), crypto.randomUUID()];
    const exam = new Exam();
    const chosen = position === 0 ? courses[1] : courses[0];
    scope.random(0, position);

    intercept((request) => {
      const path = new URL(request.url).pathname;

      if (path.startsWith("/api/surprise-training/")) {
        return {
          items: courses.map((lessonId) => ({
            lessonId,
            title: "Aula",
            slug: lessonId,
            urlSlug: lessonId,
          })),
        };
      }

      return { lessonId: chosen, version: "v1", items: exam.items };
    });

    for (const id of courses) {
      await exam.complete(id, id);
    }

    expect((await checkSurprise(exam.course, exam.change))?.lessonId).toBe(chosen);
  },
);
