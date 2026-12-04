import {
  type AssessmentSubmissionDto,
  assessmentResultDtoSchema,
  lessonAssessmentDtoSchema,
} from "@atlas/core";
import { digest, Failure, invalid } from "../../runtime";
import { availableEntries } from "./catalog";
import { instrument, questionRows } from "./data";
import { bankItem, editorialItem } from "./items";

type Item = Awaited<ReturnType<typeof bankItem>> | ReturnType<typeof editorialItem>;

export class LessonAssessment {
  private constructor(
    private readonly lessonId: string,
    private readonly version: string,
    private readonly items: Item[],
  ) {}

  static async read(db: D1Database, lessonId: string, submitted = false) {
    const plan = await instrument(db, lessonId);
    const keys = plan.entries.flatMap((item) =>
      "sourceKey" in item ? [item.sourceKey] : [],
    );
    const bank = await questionRows(db, keys);
    const entries = availableEntries(plan, bank, submitted);
    const items = await Promise.all(
      entries.map((entry, i) => {
        const id = String(i + 1);

        return "sourceKey" in entry
          ? bankItem(db, bank.get(entry.sourceKey), id)
          : editorialItem(entry, id);
      }),
    );
    const version = await digest(JSON.stringify([lessonId, items]));

    return new LessonAssessment(lessonId, version, items);
  }

  questions() {
    return lessonAssessmentDtoSchema.parse({
      lessonId: this.lessonId,
      version: this.version,
      items: this.items.map((item) => item.public),
    });
  }

  grade(submission: AssessmentSubmissionDto) {
    if (submission.version !== this.version) {
      throw new Failure(409, "ASSESSMENT_CHANGED", "Reabra a aferição atualizada.");
    }

    const choices = new Map(submission.answers.map((item) => [item.id, item.choice]));
    const items = this.items.map(({ public: { id }, letters, answer, explanation }) => {
      const chosen = choices.get(id);

      if (!chosen || !letters.includes(chosen)) {
        invalid("Selecione uma alternativa válida para cada questão da aferição.");
      }

      return { id, correct: chosen === answer, answer, explanation };
    });
    const correct = items.filter((item) => item.correct).length;

    return assessmentResultDtoSchema.parse({
      lessonId: this.lessonId,
      version: this.version,
      correct,
      total: 3,
      passed: correct >= 2,
      items: correct >= 2 ? items : items.map(({ id, correct }) => ({ id, correct })),
    });
  }
}
