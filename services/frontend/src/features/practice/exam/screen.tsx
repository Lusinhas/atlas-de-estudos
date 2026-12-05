import { useLoaderData } from "react-router";

import { attachment, bookletLabel, count, pageCount } from "@/application/data";
import { AdminLink, Page, Pager, Section } from "@/ui";

import { composedBooklet } from "../booklet/context";
import { BookletFinder } from "../concordance";
import { BookletQuestions } from "./cards.tsx";
import { partialCoverage } from "./coverage";
import type { loader } from "./index";

export default function Exam() {
  const detail = useLoaderData<typeof loader>();
  const { concordance, exam, questions } = detail;
  const booklet = composedBooklet(detail);
  const coverage = partialCoverage(exam);
  const source = attachment(exam.sourceUrl);
  const answer = attachment(exam.answerUrl);

  return (
    <Page
      title={bookletLabel(exam.booklet) || exam.title}
      description={`${exam.institution.shortName} · ${exam.year} · ${exam.phase}`}
      back={["/provas", "Arquivo de provas"]}
      action={<AdminLink section="exams" id={exam.id} />}
    >
      {(source || answer) && (
        <div className="actions">
          {source && (
            <a className="button" href={source} target="_blank" rel="noreferrer">
              Abrir prova original
            </a>
          )}
          {answer && (
            <a className="button light" href={answer} target="_blank" rel="noreferrer">
              Consultar gabarito
            </a>
          )}
        </div>
      )}
      {concordance && (
        <BookletFinder key={exam.id} map={concordance} booklet={booklet} />
      )}
      <Section
        title={
          coverage
            ? "Questões deste caderno"
            : count(questions.total, "questão neste caderno", "questões neste caderno")
        }
      >
        {coverage && <p className="bookletCoverage">{coverage}</p>}
        <BookletQuestions items={questions.items} booklet={booklet} />
        <Pager
          page={questions.page}
          pageCount={pageCount(questions)}
          total={questions.total}
        />
      </Section>
    </Page>
  );
}
