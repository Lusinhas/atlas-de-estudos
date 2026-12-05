import { useLoaderData } from "react-router";
import { count, pageCount } from "@/application/data";
import { Disclosure, Page, Pager, Section } from "@/ui";
import { CourseGate } from "../../pilots/challenge";
import { LessonRows } from "../library/rows";
import type { loader } from "./index";

export default function Course() {
  const { data, course } = useLoaderData<typeof loader>();
  const units = new Map<string, typeof data.items>();

  for (const lesson of data.items) {
    const title = lesson.module.title;

    const group = units.get(title);

    if (group) {
      group.push(lesson);
    } else {
      units.set(title, [lesson]);
    }
  }

  return (
    <CourseGate key={course.slug} course={course.slug} title={course.title}>
      <Page
        title={course.title}
        description={
          course.description?.trim() ||
          "Aprenda a interpretar comandos, comparar alternativas e revisar suas respostas antes de entregar a prova."
        }
        art="section/strategy"
        back={["/treinos", "Treinos guiados"]}
      >
        <Section title={count(course.count, "estratégia", "estratégias")}>
          {Array.from(units, ([title, lessons], index) => (
            <Disclosure
              key={title}
              className="courseGroup"
              title={title}
              open={index === 0}
            >
              <LessonRows items={lessons} inCourse />
            </Disclosure>
          ))}
          <Pager page={data.page} pageCount={pageCount(data)} total={data.total} />
        </Section>
      </Page>
    </CourseGate>
  );
}
