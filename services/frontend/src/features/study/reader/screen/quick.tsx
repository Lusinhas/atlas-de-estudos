import { Link } from "~/features/study/layout";
import type { Progress } from "~/features/study/reader/actions";
import { Formulas } from "~/features/study/reader/materials";
import type { Reading } from "~/features/study/reader/publication";
import { RichText } from "~/ui/content";
import { Icon } from "~/ui/elements";

export function Quick({
  path,
  progress,
  data,
}: {
  path: string;
  progress: Progress;
  data: Reading;
}) {
  if (progress.complete && progress.approved) {
    return (
      <>
        <section className="st-paper">
          <h2>Aula rápida</h2>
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
    <section className="st-paper st-quick">
      <span className="st-book">
        <Icon name="lock" size={18} />
      </span>
      <div>
        <h2>Liberar a Aula rápida</h2>
        <p>
          Conclua a leitura e acerte pelo menos duas das três questões da verificação
          desta aula.
        </p>
        <ul className="st-milestones">
          <li>
            <Icon name="lesson" size={16} />
            {progress.complete ? "Leitura concluída" : "Leitura a concluir"}
          </li>
          <li>
            <Icon name="exam" size={16} />
            {progress.approved ? "Verificação concluída" : "Verificação a concluir"}
          </li>
        </ul>
        <div className="st-actions">
          <Link href={path} primary>
            Ler a aula
          </Link>
          <Link href={`${path}?modo=exercicios`}>Fazer a verificação</Link>
        </div>
      </div>
    </section>
  );
}
