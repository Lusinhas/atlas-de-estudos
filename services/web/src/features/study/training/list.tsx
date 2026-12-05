import { Button, Page, Section } from "../../../ui/styles";
import { entries, useResource } from "../data";
import { Results, Status } from "../ui";

export function Tracks() {
  const source = useResource("/training");
  const items = entries(source.data?.items);

  return (
    <Page
      title="Treinos guiados"
      description="Pratique por disciplina com aulas, questões e redações em sequência."
    >
      <div className="study-callout">
        <div>
          <h2>Estratégias de prova</h2>
          <p>Pratique a leitura dos enunciados e a escolha de métodos de resolução.</p>
        </div>
        <Button href="/treinos/estrategias" variant="secondary">
          Explorar estratégias
        </Button>
      </div>
      <Section title="Escolha seu treino">
        <Status
          source={source}
          empty={
            source.data && !items.length ? "Nenhum treino publicado ainda." : undefined
          }
        />
        <Results type="track" items={items} />
      </Section>
    </Page>
  );
}
