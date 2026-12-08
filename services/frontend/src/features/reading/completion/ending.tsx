import { follow, type Mode } from "~/features/reading/modes";
import { type Progress, waiting } from "~/features/reading/progress";
import { SignIn, visitorNote } from "~/features/study/progress";
import { Icon } from "~/ui/elements";
import { Completion } from "./button";
import { completionLabel, type Target, targetLabel, verifying } from "./next";

interface Props {
  progress: Progress;
  strategy: boolean;
  shortcut?: Target;
  change: (next: Mode, anchor?: string) => void;
}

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

function sentence(progress: Progress, visitor: boolean, strategy: boolean) {
  const noun = strategy ? "a estratégia" : "a aula";

  if (visitor) {
    return visitorNote;
  }

  if (waiting(progress)) {
    return "Consultando o seu caderno…";
  }

  if (progress.complete) {
    return registered(progress);
  }

  if (verifying(progress)) {
    return "Responda às 3 questões da verificação. Com 2 acertos, a leitura fica registrada e a Aula rápida é liberada.";
  }

  return `Conclua ${noun} para registrar a leitura no seu caderno.`;
}

function registered(progress: Progress) {
  if (progress.approved) {
    return "Leitura registrada e verificação aprovada. A Aula rápida está liberada.";
  }

  return verifying(progress)
    ? "Leitura registrada no seu caderno. Faça a verificação para liberar a Aula rápida."
    : "Leitura registrada no seu caderno.";
}
