import type { LessonDetailDto } from "@atlas/core";
import { lessonPath, readingNoun } from "@/application/data";
import { Capture } from "@/application/data/notebook";
import { Button } from "@/ui";

import type { Mastery } from "../../mastery/surface/state";
import { ReadingPanel } from "../panels";
import { Completion } from "./completion";

export function ReadingJournal({
  detail,
  progress,
}: {
  detail: LessonDetailDto;
  progress: Mastery["progress"];
}) {
  const { lesson, previous, next } = detail;
  const href = lessonPath(lesson);
  const noun = readingNoun(lesson.course.slug);

  return (
    <>
      <ReadingPanel className="lessonNotes" icon="write" title="Minhas anotações">
        <div className="readingInset">
          <Capture
            key={lesson.id}
            collection="note"
            id={`lesson:${lesson.id}`}
            title={lesson.title}
            href={href}
            label={`Anotação sobre a ${noun.toLocaleLowerCase("pt-BR")}`}
            placeholder="Registre uma ideia ou dúvida desta aula."
          />
        </div>
      </ReadingPanel>
      <div className="lessonActions">
        <Completion
          lesson={lesson}
          completed={progress.completed}
          status={progress.status}
          retry={progress.retry}
        />
        {previous && (
          <Button variant="light" to={lessonPath(previous)}>
            {noun} anterior
          </Button>
        )}
        {next && (
          <Button variant="light" to={lessonPath(next)}>
            Próxima {noun.toLocaleLowerCase("pt-BR")}
          </Button>
        )}
      </div>
    </>
  );
}
