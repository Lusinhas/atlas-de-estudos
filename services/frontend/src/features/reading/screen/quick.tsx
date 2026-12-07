import type { Progress } from "~/features/reading/actions";
import { modeLink } from "~/features/reading/layout";
import { Formulas } from "~/features/reading/materials";
import type { Reading } from "~/features/reading/publication";
import { RichText } from "~/ui/content";
import { AtlasIcon, ButtonLink, Icon, Illustration } from "~/ui/elements";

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

  return (
    <section className="window st-quick" aria-labelledby="titulo-aula-rapida">
      <span className="st-glyph">
        <AtlasIcon name="lock" size={16} />
      </span>
      <div className="st-quick-copy">
        <h2 id="titulo-aula-rapida">Liberar a Aula rápida</h2>
        <p>
          Conclua a leitura e acerte pelo menos duas das três questões da verificação
          desta aula.
        </p>
        <ul className="st-milestones" aria-live="polite">
          <Milestone done={progress.complete}>
            {progress.complete ? "Leitura concluída" : "Leitura a concluir"}
          </Milestone>
          <Milestone done={progress.approved}>
            {progress.approved ? "Verificação concluída" : "Verificação a concluir"}
          </Milestone>
        </ul>
        <div className="actions">
          <ButtonLink href={path} primary press>
            Ler a aula
          </ButtonLink>
          <ButtonLink href={`${modeLink(path, "exercicios")}#verificacao`} press>
            Fazer a verificação
          </ButtonLink>
        </div>
      </div>
      <Illustration src="/art/sections/library.png" as="div" className="masthead-art" />
    </section>
  );
}

function Milestone({ done, children }: { done: boolean; children: string }) {
  return (
    <li data-done={done || undefined}>
      <Icon name={done ? "success" : "dot"} size={16} />
      {children}
    </li>
  );
}
