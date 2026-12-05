import { useLoaderData } from "react-router";

import { attachment } from "@/application/data";
import { Icon, Page } from "@/ui";

import type { loader } from "./index";
import { ModelText } from "./letter";
import { ModelComments, modelNotes } from "./notes";
import { ModelSources } from "./sources";

export default function Model() {
  const model = useLoaderData<typeof loader>();
  const source = attachment(model.sourceUrl);
  const criteria = attachment(model.criteriaUrl);
  const { comments, notes } = modelNotes(model.comments);
  const details = [model.board, model.year, model.genre, model.author];
  const companion = Boolean(comments.length || notes.length || source || criteria);

  return (
    <Page
      title={model.title}
      description={details.filter(Boolean).join(" · ")}
      back={["/redacoes/modelos", "Modelos de redação"]}
    >
      <div className={companion ? "modelDesk" : "modelDesk solo"}>
        <article className="modelPaper">
          <header>
            <h2>
              <span className="modelMark">
                <Icon name="write" size={20} />
              </span>
              Texto do modelo
            </h2>
            {model.score !== null && (
              <strong>
                Nota {model.score}
                {model.maxScore !== null && ` / ${model.maxScore}`}
              </strong>
            )}
          </header>
          <ModelText blocks={model.content} genre={model.genre} />
        </article>
        {companion && (
          <aside className="modelNotes">
            <ModelComments comments={comments} />
            <ModelSources
              text={source}
              criteria={criteria}
              combined={Boolean(
                source && criteria && model.sourceUrl === model.criteriaUrl,
              )}
              notes={notes}
            />
          </aside>
        )}
      </div>
    </Page>
  );
}
