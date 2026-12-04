import { Button } from "@/ui";
import { Choices } from "../../common";
import { type diagnostic, probes } from "../questions";

type Record = ReturnType<typeof diagnostic>;
interface Props {
  data: Record;
  ready: boolean;
  value: string;
  choose(text: string): void;
  save(change: Partial<Record>): void;
}

export function ProbeStep({ data, ready, value, choose, save }: Props) {
  const probe = probes[data.step];

  if (!probe) {
    return null;
  }

  const retry = data.phase === "retry";
  const correct = value === (retry ? probe.equivalent : probe.answer);

  if (data.phase === "example") {
    return (
      <>
        <h3>Retome {probe.title.toLocaleLowerCase("pt-BR")}</h3>
        <p>{probe.explanation}</p>
        <div className="actions">
          <Button
            variant="light"
            to={`/aulas/matematica/${probe.slug}?modo=exemplos&retomada=juros#${probe.anchor}`}
          >
            Ver o exemplo na aula
          </Button>
          <Button disabled={!ready} onClick={() => save({ phase: "retry" })}>
            Tentar uma questão equivalente
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <h3>{probe.title}</h3>
      <Choices
        prompt={retry ? probe.again : probe.prompt}
        choices={retry ? probe.alternatives : probe.choices}
        value={value}
        select={choose}
        disabled={!ready}
      />
      <Button
        disabled={!ready || !value}
        onClick={() =>
          save({
            first: retry ? data.first : [...data.first, value],
            step: correct ? data.step + 1 : data.step,
            phase: correct ? "first" : "example",
          })
        }
      >
        Conferir resposta
      </Button>
    </>
  );
}
