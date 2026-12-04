import type { Section, Subject, Unit, Units } from "../archive";
import type { Lesson } from "../source";
import { formulaGuide } from "./formulas";
import { completeSections } from "./sections";

export class Course {
  private readonly positions = new Map<string, number>();
  private readonly groups = new Map<string, Unit>();

  constructor(
    readonly subject: Subject,
    private readonly units: Units,
    private readonly lessons: Map<string, Lesson>,
    name: string,
    private readonly sections: ReadonlyMap<string, Section[]>,
  ) {
    for (const unit of units.summaries.filter((item) => item.subject === name)) {
      this.groups.set(unit.unit, unit);

      for (const title of units.ordered(unit)) {
        if (!lessons.has(title)) {
          throw new Error(`Aula do índice ausente: ${name} / ${title}`);
        }

        this.positions.set(title, this.positions.size + 1);
      }
    }
  }

  get order() {
    return [...this.positions.keys()].map((title) => {
      const lesson = this.lessons.get(title);

      if (!lesson) {
        throw new Error(`Aula do curso ausente: ${title}`);
      }

      return lesson.sourceKey;
    });
  }

  material(lesson: Lesson) {
    const chapter = this.subject.chapters.get(lesson.title);
    const theory = this.subject.theory.get(lesson.title);
    const name = chapter?.unit ?? lesson.title.replace(/^Guia da unidade: /u, "");
    const group = this.groups.get(name);
    const position = this.positions.get(lesson.title);

    return {
      concept: this.concept(group, lesson),
      formulaGuide: formulaGuide(
        chapter?.instruction?.formulaGuide ??
          theory?.formulaGuide ??
          chapter?.formulaGuide,
        lesson.content.figures,
      ),
      formulaRelation: chapter?.relation,
      fractionModel: chapter?.instruction?.fractionModel,
      guided:
        group?.topics[0]?.chapter === lesson.title ? this.units.guide(name) : null,
      unit: group ? this.outline(group, lesson) : null,
      ...(position && { coursePosition: position, courseTotal: this.positions.size }),
    };
  }

  private concept(group: Unit | undefined, lesson: Lesson) {
    const topic = group?.topics.find((item) => item.chapter === lesson.title);

    if (!topic) {
      return null;
    }

    return {
      title: topic.title,
      definition: topic.definition,
      outline: topic.outline,
      sections: completeSections(
        this.sections.get(lesson.title),
        this.subject.theory.get(lesson.title),
        lesson.content.text,
      ),
    };
  }

  private outline(group: Unit, lesson: Lesson) {
    const lessons = this.units.ordered(group).map((title) => {
      const target = this.lessons.get(title);

      if (!target) {
        throw new Error(`Vínculo editorial ausente: ${title}`);
      }

      return { sourceKey: target.sourceKey };
    });
    const first = group.topics[0]?.chapter === lesson.title;
    const opening = first ? (this.subject.openings.get(group.unit) ?? []) : [];

    return { title: group.title, opening, terms: group.terms, lessons };
  }
}
