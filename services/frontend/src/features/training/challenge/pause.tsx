import { ButtonLink, Icon } from "~/ui/elements";
import { Crumb, type CrumbStep, PageHeader } from "~/ui/page";

const title = "Pausa após o treino surpresa";

export function Pause({ until, trail }: { until: number; trail: CrumbStep[] }) {
  const time = new Date(until).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="st-swap">
      <Crumb trail={[...trail, { label: title }]} />
      <PageHeader
        area="training"
        title={title}
        description={`Retome esta disciplina às ${time}.`}
      />
      <section className="next-step st-pause" aria-labelledby="pausa-proximo">
        <h2 id="pausa-proximo">Enquanto isso</h2>
        <p>Revise outra disciplina ou pratique com um treino guiado.</p>
        <div className="actions">
          <ButtonLink href="/aulas">
            <Icon name="lesson" size={16} />
            Voltar à biblioteca
          </ButtonLink>
          <ButtonLink href="/treinos" primary>
            Ver treinos guiados
            <Icon name="arrow" size={16} />
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
