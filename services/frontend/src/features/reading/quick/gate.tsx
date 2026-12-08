import type { ReactNode } from "react";
import { Box } from "~/features/reading/boxes";
import { follow, type Mode, modeLink } from "~/features/reading/modes";
import { type Progress, waiting } from "~/features/reading/progress";
import type { Reader } from "~/features/reading/verification";
import { Icon } from "~/ui/elements";

interface Props {
  progress: Progress;
  reader: Reader;
}

interface MilestoneProps {
  number: number;
  title: string;
  done: boolean;
  pending: boolean;
  children: ReactNode;
}

interface GoProps {
  reader: Reader;
  mode: Mode;
  anchor?: string;
  children: ReactNode;
}

export function Gate({ progress, reader }: Props) {
  const pending = waiting(progress);

  return (
    <Box
      id="liberar-aula-rapida"
      title="Liberar a Aula rápida"
      icon="padlock"
      className="st-gate"
      bare
    >
      <p className="st-remark">
        Conclua a leitura e acerte pelo menos duas das três questões da verificação. Ao
        passar na verificação, a leitura também fica registrada.
      </p>
      <ol className="st-rows" aria-live="polite">
        <Milestone
          number={1}
          title="Leitura da aula"
          done={progress.complete}
          pending={pending}
        >
          <Go reader={reader} mode="teoria">
            Ler a aula
          </Go>
        </Milestone>
        <Milestone
          number={2}
          title="Verificação da aula"
          done={progress.approved}
          pending={pending}
        >
          <Go reader={reader} mode="exercicios" anchor="verificacao">
            Fazer a verificação
          </Go>
        </Milestone>
      </ol>
    </Box>
  );
}

export function Go({ reader, mode, anchor, children }: GoProps) {
  const href = modeLink(reader.path, mode) + (anchor ? `#${anchor}` : "");

  return (
    <a
      className="st-go"
      href={href}
      onClick={(event) => follow(event, () => reader.change(mode, anchor))}
    >
      {children}
      <Icon name="arrow" size={16} />
    </a>
  );
}

function Milestone({ number, title, done, pending, children }: MilestoneProps) {
  const state = pending ? "Carregando…" : done ? "Concluída" : "A concluir";

  return (
    <li className="st-milestone" data-done={done || undefined}>
      <span className="st-index" aria-hidden="true">
        {done ? <Icon name="check" size={14} /> : number}
      </span>
      <span className="meta st-milestone-text">
        <strong>{title}</strong>
        <span key={state} className="arrive">
          {state}
        </span>
      </span>
      {!done && children}
    </li>
  );
}
