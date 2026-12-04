import { missing } from "../../runtime";
import { reader } from "../lessons";
import { questionDetail } from "../practice";
import { availableLessons, summary } from "./lessons";

export async function offline(db: D1Database, id?: string) {
  const complete = await availableLessons(db, id);

  if (!id) {
    return { items: complete.map(({ lesson }) => summary(lesson)) };
  }

  const requested = complete[0];

  if (!requested) {
    missing();
  }

  const [lesson, questions] = await Promise.all([
    reader(db, [requested.lesson.slug]),
    Promise.all(requested.questions.map(({ id }) => questionDetail(db, id))),
  ]);
  const [verified] = await availableLessons(db, id);

  if (
    !verified?.questions.every((q, index) => q.id === requested.questions[index]?.id) ||
    verified.lesson.slug !== requested.lesson.slug
  ) {
    missing();
  }

  const included = new Set(requested.questions.map((item) => item.id));
  const study = lesson.study && {
    ...lesson.study,
    examples: lesson.study.examples.map((example) => ({
      ...example,
      questionId:
        example.questionId && included.has(example.questionId)
          ? example.questionId
          : null,
    })),
    bankExamples: [],
    application: null,
  };

  return { lesson: { ...lesson, study }, questions };
}
