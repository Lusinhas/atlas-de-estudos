import { useLoaderData } from "react-router";
import { route } from "@/application/data";
import { Capture } from "@/application/data/notebook";
import { Button, Disclosure, Icon } from "@/ui";
import { Material, SupportingMaterial } from "@/ui/material";
import { FigurePreview, QuestionFigureExam } from "@/ui/material/media/frame";
import { questionStatement } from "@/ui/material/statements";
import { PromptSheets } from "../../writing/prompt/packet";
import { Attempt } from "../attempt";
import { Booklet } from "../booklet";
import { questionPath } from "../booklet/context";
import { summation } from "../summation";
import { QuestionHeader } from "./header";
import type { loader } from "./index";
import { Solution } from "./solution";

export default function Question() {
  const item = useLoaderData<typeof loader>();
  const sum = summation(item);
  const title =
    item.exam.institution.shortName +
    " " +
    item.exam.year +
    " · Questão " +
    item.number;
  const Reading = item.kind === "redacao" ? PromptSheets : Material;

  return (
    <QuestionFigureExam value={item.exam}>
      <div className="page wrap exercisePage">
        <QuestionHeader item={item} sum={Boolean(sum)} />
        <div className="exerciseGrid">
          <div className="exerciseColumn">
            <section className="exercisePaper" data-summation={sum ? true : undefined}>
              <header className="exerciseHead">
                <Icon name="write" size={19} />
                <h2>Resolva a questão</h2>
              </header>
              {Boolean(item.context?.length) &&
                (item.kind === "redacao" ? (
                  <Disclosure
                    title="Material de apoio"
                    className="questionSupport"
                    open
                  >
                    <PromptSheets blocks={item.context ?? []} assets={item.assets} />
                  </Disclosure>
                ) : (
                  <SupportingMaterial
                    blocks={item.context ?? []}
                    assets={item.assets}
                  />
                ))}
              {(!sum || sum.lead.length > 0) && (
                <div className="exerciseStatement">
                  <FigurePreview value>
                    <Reading
                      blocks={sum?.lead ?? questionStatement(item)}
                      assets={item.assets}
                      support
                    />
                  </FigurePreview>
                </div>
              )}
              <Attempt key={item.id} question={item} title={title} sum={sum} />
            </section>
            <Solution key={item.id} item={item} />
            <nav className="questionNavigation" aria-label="Navegação entre questões">
              <Button to="/questoes" variant="light">
                <Icon name="back" size={16} /> Voltar ao banco
              </Button>
              {item.nextQuestionId && (
                <Button to={questionPath(item.nextQuestionId, item.selectedBooklet)}>
                  Próxima questão <Icon name="arrow" size={16} />
                </Button>
              )}
            </nav>
          </div>
          <aside className="exerciseAside" aria-label="Caderno e prova">
            <section className="exerciseNotes">
              <h2>
                <Icon name="write" /> Minhas anotações
              </h2>
              <Capture
                key={item.id}
                collection="note"
                id={`question:${item.id}`}
                href={route("questoes", item.id)}
                title={title}
                label="Anotação sobre a questão"
                placeholder="O que ajudou você a resolver esta questão?"
              />
            </section>
            <Booklet item={item} />
          </aside>
        </div>
      </div>
    </QuestionFigureExam>
  );
}
