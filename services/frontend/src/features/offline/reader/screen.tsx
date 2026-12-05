import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Button, Page, Section } from "../../../ui/styles";
import { identifier, object } from "../../study/data";
import { Material } from "../../study/material";
import { forOfflineLesson, localPacket, type SavedPacket } from "../data";
import { OfflineQuestion } from "./question";

type State = { id: string; packet?: SavedPacket; problem?: string };

export function OfflineReader() {
  const [query] = useSearchParams();
  const id = query.get("aula") ?? "";
  const state = usePacket(id);

  return (
    <Page
      title={state?.packet?.title ?? "Leitor sem rede"}
      back={{
        href: "/caderno/sem-rede",
        label: "Aulas baixadas",
      }}
    >
      {state?.problem ? <p role="alert">{state.problem}</p> : null}
      {!state && id ? <p role="status">Abrindo aula baixada…</p> : null}
      {!id ? <p>Abra uma das aulas baixadas para começar.</p> : null}
      {state?.packet ? <Reading key={id} packet={state.packet} /> : null}
    </Page>
  );
}

function Reading({ packet }: { packet: SavedPacket }) {
  const [selected, select] = useState(0);
  const lesson = object(packet.detail.lesson);
  const question = packet.questions[selected];

  return (
    <>
      <article className="study-reader">
        <Material value={lesson.content} assets={packet.detail.assets} />
      </article>
      <Section title="Pratique com a aula">
        <nav className="study-adjacent" aria-label="Questões baixadas">
          {packet.questions.map((item, index) => (
            <Button
              key={identifier(item.id)}
              aria-pressed={index === selected}
              variant="secondary"
              onClick={() => select(index)}
            >
              Questão {index + 1}
            </Button>
          ))}
        </nav>
        {question ? (
          <OfflineQuestion
            key={identifier(question.id)}
            question={question}
            position={selected + 1}
          />
        ) : null}
      </Section>
    </>
  );
}

function usePacket(id: string) {
  const [state, setState] = useState<State>();
  useEffect(() => {
    let mounted = true;

    if (id) {
      void localPacket(id).then(
        (packet) => {
          if (mounted) {
            setState(
              packet
                ? { id, packet: forOfflineLesson(packet, id) }
                : { id, problem: "Esta aula não está baixada neste aparelho." },
            );
          }
        },
        () => {
          if (mounted) {
            setState({ id, problem: "Não foi possível abrir esta aula." });
          }
        },
      );
    }

    return () => {
      mounted = false;
    };
  }, [id]);

  return state?.id === id ? state : undefined;
}
