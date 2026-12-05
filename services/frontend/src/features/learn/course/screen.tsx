import { useLoaderData } from "react-router";
import { readingPath } from "@/application/data";
import { Button, Page } from "@/ui";
import { courseCover } from "@/ui/art";
import { CourseGate } from "../../pilots/challenge";
import { Curriculum } from "../curriculum";
import type { loader } from "./index";

export default function Course() {
  const outline = useLoaderData<typeof loader>();
  const { course, stages, complements } = outline;
  const first =
    stages.find((stage) => stage.lessons.length)?.lessons[0] ?? complements[0];

  return (
    <CourseGate key={course.slug} course={course.slug} title={course.title}>
      <Page
        title={course.title}
        description={course.description}
        art={courseCover(course.slug) ? `course/${course.slug}` : undefined}
        back={["/aulas", "Biblioteca de aulas"]}
        action={
          first && (
            <Button to={readingPath(first.courseSlug, first.urlSlug || first.slug)}>
              Começar a leitura
            </Button>
          )
        }
      >
        <Curriculum {...outline} />
      </Page>
    </CourseGate>
  );
}
