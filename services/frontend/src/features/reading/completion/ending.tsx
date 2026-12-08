import { follow, type Mode } from "~/features/reading/modes";
import { type Progress, waiting } from "~/features/reading/progress";
import { SignIn, visitorNote } from "~/features/study/progress";
import { Icon } from "~/ui/elements";
import { Completion, doneLabel } from "./button";
import { completionLabel, type Target, targetLabel, verifying } from "./next";

interface Props {
  progress: Progress;
  strategy: boolean;
  shortcut?: Target;
  change: (next: Mode, anchor?: string) => void;
}

type Fact = [term: string, value: string, done: boolean];

export function Ending({ progress, strategy, shortcut, change }: Props) {
  const visitor = progress.member === false;
  const target = shortcut?.mode;

  return (
    <section id="concluir" className="st-ending" aria-labelledby="concluir-titulo">
      <h2 id="concluir-titulo" className="st-ending-title">
        <Icon name="flag" size={16} />
        Ao terminar a leitura
      </h2>
      <p className="st-ending-text">{sentence(progress, visitor, strategy)}</p>
      <Status facts={facts(progress, visitor)} />
      <div className="st-ending-actions">
        {visitor ? (
          <SignIn label="Entrar" />
        ) : (
          <Completion progress={progress} label={completionLabel(progress, strategy)} />
        )}
        {shortcut && (
          <a
            className="button st-ending-shortcut"
            href={shortcut.href}
            onClick={(event) =>
              target && follow(event, () => change(target, shortcut.anchor))
            }
          >
            {targetLabel(shortcut)}
            <Icon name="arrow" size={16} />
          </a>
        )}
      </div>
    </section>
  );
}

function Status({ facts }: { facts: Fact[] }) {
  if (!facts.length) {
    return null;
  }

  return (
    <dl className="facts plain st-status">
      {facts.map(([term, value, done]) => (
        <div key={term} data-done={done || undefined}>
          <dt>{term}</dt>
          <dd>
            {done && (
              <span className="st-done-mark" aria-hidden="true">
                <Icon name="correct" size={16} />
              </span>
            )}
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function sentence(progress: Progress, visitor: boolean, strategy: boolean) {
  const noun = strategy ? "a estratégia" : "a aula";

  if (visitor) {
    return visitorNote;
  }

  if (waiting(progress)) {
    return "Consultando o seu caderno…";
  }

  if (verifying(progress)) {
    return "Responda às 3 questões da verificação. Com 2 acertos, a leitura fica registrada e a Aula rápida é liberada.";
  }

  if (progress.complete) {
    return progress.approved
      ? "Leitura registrada e verificação aprovada. A Aula rápida está liberada."
      : "Leitura registrada no seu caderno.";
  }

  return `Conclua ${noun} para registrar a leitura no seu caderno.`;
}

function facts(progress: Progress, visitor: boolean): Fact[] {
  const { complete, approved, version } = progress;
  const items: Fact[] = [];

  if (!visitor) {
    items.push(["Leitura", state(progress, complete, doneLabel), complete]);
  }

  if (version) {
    items.push(["Verificação", state(progress, approved, "Aprovada"), approved]);
  }

  return items;
}

function state(progress: Progress, done: boolean, value: string) {
  if (waiting(progress)) {
    return "Carregando…";
  }

  return done ? value : "Pendente";
}
