import { studyDocument } from "@atlas/db";
import { LessonSections, type Subject, Units } from "../archive";
import { DividedLessons } from "../divisions";
import { Assessments, ExampleCatalog } from "../examples";
import { planIntroduction } from "../introductions";
import { Practice } from "../practice";
import { Seed } from "../seed";
import { type Lesson, sourceQuestions } from "../source";
import { Course } from "./course";
import { application, examples } from "./examples";

export async function generate(
  source: string,
  old: string,
  courses: Map<string, string>,
  lessons: Lesson[],
  subjects: Map<string, Subject>,
) {
  const needed = new Set<string>();
  const assessments = await Assessments.load(lessons, needed);
  const [practice, divisions] = await Promise.all([
    Practice.load(),
    DividedLessons.load(),
  ]);
  const examplesByLesson = await ExampleCatalog.load();
  examplesByLesson.collect(needed);

  for (const subject of subjects.values()) {
    subject.collect(needed);
  }

  const bank = await sourceQuestions(source, needed);
  const units = await Units.load(old);
  const sections = await LessonSections.load(old);
  const seed = new Seed();

  for (const [name, slug] of courses) {
    const subject = subjects.get(slug);

    if (!subject) {
      continue;
    }

    const titles = new Map(
      lessons.filter((l) => l.courseSlug === slug).map((l) => [l.title, l]),
    );

    for (const title of subject.examples.keys()) {
      if (!titles.has(title)) {
        throw new Error(`Adaptação sem aula disponível: ${name} / ${title}`);
      }
    }

    const course = new Course(subject, units, titles, name, sections.forSubject(name));

    const order = divisions.expand(course.order);
    const positions = new Map(order.map((key, i) => [key, i + 1]));

    seed.order(slug, order);

    for (const [title, item] of titles) {
      const chapter = subject.chapters.get(title);
      const revision = chapter?.instruction ?? chapter;
      const adapted = examples(subject.examples.get(title) ?? [], bank);
      const bankExamples = examplesByLesson.forLesson(item.sourceKey, adapted, bank);
      const document = studyDocument.parse({
        ...course.material(item),
        layout: await planIntroduction(
          revision,
          item.content.blocks,
          !chapter?.instruction,
        ),
        assessment: assessments.forLesson(item.sourceKey, bank),
        examples: adapted,
        bankExamples,
        application: application(subject, title, bank),
      });

      divisions.write(seed, item.sourceKey, document, practice, positions);
    }
  }

  return seed.build();
}
