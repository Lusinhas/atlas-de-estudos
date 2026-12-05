import { reviewsFor } from "@atlas/notebook";
import { useNotebook } from "@/application/data/notebook";
import { Button, Page, Section } from "@/ui";
import { titleFor } from "../../pilots/revision/catalog/pool";
import { ReviewSession } from "../../pilots/revision/session";
import "@/ui/theme/learning";

export default function Review() {
  const entries = useNotebook();
  const schedules = reviewsFor(entries);
  const dates = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" });

  return (
    <Page
      title="Revisão espaçada"
      back={["/caderno", "Meu caderno"]}
      description="Retome frações e porcentagens dois, sete e quatorze dias depois, com outras questões da mesma habilidade."
    >
      <ReviewSession />
      <Section
        title="Seu calendário"
        action={
          <Button variant="light" to="/caderno?fila=revisao">
            Abrir fila manual de revisão
          </Button>
        }
      >
        {schedules.length ? (
          schedules.map(({ sourceId, skill, stages }) => (
            <article key={sourceId} className="paper">
              <h3>{titleFor(skill)}</h3>
              <ul>
                {stages.map((stage) => (
                  <li key={stage.day}>
                    {dates.format(new Date(stage.dueAt))} · {stage.day}º dia ·{" "}
                    {stage.attempt
                      ? stage.attempt.correct === true
                        ? "Acerto na primeira tentativa"
                        : stage.attempt.correct === false
                          ? "Erro na primeira tentativa"
                          : "Respondida"
                      : "A fazer"}
                  </li>
                ))}
              </ul>
              <Button variant="light" to={`/questoes/${sourceId}`}>
                Ver questão que originou a revisão
              </Button>
            </article>
          ))
        ) : (
          <p>
            Ao errar uma questão de frações ou porcentagem, ou marcá-la para revisar,
            você poderá agendar uma retomada.
          </p>
        )}
      </Section>
    </Page>
  );
}
