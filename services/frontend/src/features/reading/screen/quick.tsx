import type { ReactNode } from "react";
import type { Progress } from "~/features/reading/actions";
import { modeLink } from "~/features/reading/layout";
import { Formulas } from "~/features/reading/materials";
import type { Reading } from "~/features/reading/publication";
import { Facts } from "~/features/study/layout";
import { RichText } from "~/ui/content";
import { AtlasIcon } from "~/ui/elements";

interface Props {
  path: string;
  progress: Progress;
  data: Reading;
}

export function Quick({ path, progress, data }: Props) {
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

  return <Gate path={path} progress={progress} />;
}

function Gate({ path, progress }: Omit<Props, "data">) {
  const { complete, approved } = progress;

  return (
    <section className="st-panel st-quick" aria-labelledby="titulo-aula-rapida">
      <header className="st-head">
        <h2 id="titulo-aula-rapida">
          <AtlasIcon name="padlock" size={16} />
          Liberar a Aula rápida
        </h2>
      </header>
      <p className="st-note">
        Conclua a leitura e acerte pelo menos duas das três questões da verificação
        desta aula.
      </p>
      <ol className="st-rows" aria-live="polite">
        <Milestone number={1} title="Leitura da aula" done={complete}>
          <a className="st-go" href={path}>
            Ler a aula
            <AtlasIcon name="arrow" size={16} />
          </a>
        </Milestone>
        <Milestone number={2} title="Verificação da aula" done={approved}>
          <a className="st-go" href={`${modeLink(path, "exercicios")}#verificacao`}>
            Fazer a verificação
            <AtlasIcon name="arrow" size={16} />
          </a>
        </Milestone>
      </ol>
    </section>
  );
}

interface MilestoneProps {
  number: number;
  title: string;
  done: boolean;
  children: ReactNode;
}

function Milestone({ number, title, done, children }: MilestoneProps) {
  return (
    <li className="st-milestone" data-done={done || undefined}>
      <span className="st-index" aria-hidden="true">
        {done ? <AtlasIcon name="correct" size={16} /> : number}
      </span>
      <span className="st-line">
        <strong>{title}</strong>
        <Facts items={[done ? "Concluída" : "A concluir"]} />
      </span>
      {children}
    </li>
  );
}
