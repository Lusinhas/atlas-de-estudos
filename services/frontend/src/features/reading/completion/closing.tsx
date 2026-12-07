import type { Progress } from "~/features/reading/actions";
import { Notes } from "~/features/reading/notes";
import type { Reading } from "~/features/reading/publication";
import { lessonLink } from "~/features/study/routing";
import { ButtonLink, Icon } from "~/ui/elements";
import { Completion } from "./button";
import { Sources } from "./sources";

interface Props {
  data: Reading;
  path: string;
  progress: Progress;
  strategy: boolean;
}

export function Closing({ data, path, progress, strategy }: Props) {
  const { lesson, previous, next } = data;

  return (
    <div className="st-closing">
      <Sources data={data} />
      <Notes key={lesson.slug} id={lesson.slug} title={lesson.title} url={path} />
      <div className="st-strip st-lessonactions" id="concluir">
        <Completion key={lesson.id} progress={progress} strategy={strategy} />
        {previous && (
          <ButtonLink href={lessonLink(previous)} press>
            <Icon name="back" size={16} />
            {strategy ? "Estratégia anterior" : "Aula anterior"}
          </ButtonLink>
        )}
        {next && (
          <ButtonLink href={lessonLink(next)} press>
            {strategy ? "Próxima estratégia" : "Próxima aula"}
            <Icon name="arrow" size={16} />
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
