import type { ReactNode } from "react";
import type { Progress } from "~/features/reading/actions";
import { Formulas } from "~/features/reading/materials";
import { follow, type Mode, modeLink } from "~/features/reading/modes";
import type { Reading } from "~/features/reading/publication";
import type { Reader } from "~/features/reading/verification";
import { Done } from "~/features/study/layout";
import { RichText } from "~/ui/content";
import { Icon } from "~/ui/elements";

interface Props {
  progress: Progress;
  data: Reading;
  reader: Reader;
}

interface MilestoneProps {
  number: number;
  title: string;
  done: boolean;
  children: ReactNode;
}

interface GoProps {
  reader: Reader;
  mode: Mode;
  anchor?: string;
  children: ReactNode;
}

export function Quick({ progress, data, reader }: Props) {
  if (progress.complete && progress.approved) {
    return (
      <>
        <section className="st-paper st-prose" aria-labelledby="titulo-aula-rapida">
          <h2 id="titulo-aula-rapida">Aula rápida</h2>
          <RichText value={data.study.concept?.definition || data.lesson.excerpt} />
          {data.study.unit?.terms.map(([key, text]) => (
            <section key={key}>
              <h3>{key}</h3>
              <RichText value={text} />
            </section>
          ))}
        </section>
        <Formulas study={data.study} />
      </>
    );
  }

  return <Gate progress={progress} reader={reader} />;
}

function Gate({ progress, reader }: Omit<Props, "data">) {
  return (
    <section className="st-panel st-gate" aria-labelledby="titulo-aula-rapida">
      <header className="st-head">
        <h2 id="titulo-aula-rapida">
          <Icon name="padlock" size={16} />
          Liberar a Aula rápida
        </h2>
      </header>
      <p className="st-note">
        Conclua a leitura e acerte pelo menos duas das três questões da verificação
        desta aula. Ao passar na verificação, a leitura também fica registrada.
      </p>
      <ol className="st-rows" aria-live="polite">
        <Milestone number={1} title="Leitura da aula" done={progress.complete}>
          <Go reader={reader} mode="teoria">
            Ler a aula
          </Go>
        </Milestone>
        <Milestone number={2} title="Verificação da aula" done={progress.approved}>
          <Go reader={reader} mode="exercicios" anchor="verificacao">
            Fazer a verificação
          </Go>
        </Milestone>
      </ol>
    </section>
  );
}

function Milestone({ number, title, done, children }: MilestoneProps) {
  return (
    <li className="st-milestone" data-done={done || undefined}>
      <span className="st-index" aria-hidden="true">
        {done ? <Icon name="correct" size={16} /> : number}
      </span>
      <span className="st-line">
        <strong>{title}</strong>
        {done ? <Done /> : <small className="st-facts">A concluir</small>}
      </span>
      {children}
    </li>
  );
}

function Go({ reader, mode, anchor, children }: GoProps) {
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
