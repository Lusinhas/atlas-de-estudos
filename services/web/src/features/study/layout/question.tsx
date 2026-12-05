import type { ReactNode } from "react";
import { Link } from "react-router";
import { firstText, identifier, object, type RecordData } from "../data";
import "./question.css";

interface Props {
  row: RecordData;
  title: string;
  children: ReactNode;
}

const difficulty: Record<string, string> = {
  facil: "Fácil",
  media: "Média",
  dificil: "Difícil",
};
const kinds: Record<string, string> = {
  objetiva: "Objetiva",
  discursiva: "Discursiva",
};

export function QuestionLayout({ row, title, children }: Props) {
  const exam = object(row.exam);
  const institution = object(exam.institution ?? row.institution);
  const number = identifier(row.number);
  const board = firstText(institution.shortName, institution.name);
  const year = identifier(exam.year);
  const subject = firstText(object(row.subject).name, object(row.topic).name);
  const kind = firstText(row.kind);
  const level = firstText(row.difficulty);
  const metadata = [subject, kinds[kind] ?? kind].filter(Boolean).join(" · ");

  return (
    <div className="atlas-container atlas-page study-question">
      <nav className="atlas-breadcrumb" aria-label="Caminho da página">
        <Link to="/">Início</Link>
        <span aria-hidden="true">/</span>
        <Link to="/questoes">Banco de questões</Link>
      </nav>
      {number ? (
        <header className="study-ticket">
          <h1>
            <span>Questão</span>
            {number}
          </h1>
          <div>
            {board || year ? (
              <strong>{[board, year].filter(Boolean).join(" · ")}</strong>
            ) : null}
            {exam.phase ? <p>{firstText(exam.phase)}</p> : null}
            {metadata ? <p>{metadata}</p> : null}
            {level ? <small>{difficulty[level] ?? level}</small> : null}
          </div>
        </header>
      ) : (
        <h1>{title}</h1>
      )}
      {children}
    </div>
  );
}
