import { notebook, readSurprise } from "@atlas/notebook";
import { useEffect, useState } from "react";
import { loadPacket, type Packet } from "../../data/offline/storage";
import { Question } from "../questions";
import { Article } from "./article";

export function Reading({ id }: { id: string }) {
  const [packet, setPacket] = useState<Packet>();
  const [notice, setNotice] = useState("Abrindo aula…");
  const [gate, setGate] = useState("");

  useEffect(() => {
    let revision = 0;
    let alive = true;
    const current = loadPacket(id);

    async function check(ticket: number) {
      const item = await current;
      const course = item?.lesson.lesson.course.slug;
      const active = course && (await readSurprise(course));

      if (!alive || ticket !== revision) {
        return;
      }

      setGate(active && course ? "/aulas/" + encodeURIComponent(course) : "");
      setPacket(active ? undefined : item);
      setNotice(
        active
          ? "Conclua o treino surpresa desta disciplina para retomar a leitura."
          : item
            ? ""
            : "Esta aula não está mais salva neste aparelho.",
      );
    }

    function update() {
      const ticket = ++revision;

      void check(ticket).catch(() => {
        if (alive && ticket === revision) {
          setGate("");
          setPacket(undefined);
          setNotice(
            "Não foi possível abrir os dados locais. Recarregue para tentar novamente.",
          );
        }
      });
    }

    const stop = notebook.listen(update);
    update();

    return () => {
      alive = false;
      stop();
    };
  }, [id]);

  if (!packet) {
    return (
      <section>
        <h1>Leitura sem rede</h1>
        <p role="status">{notice}</p>
        {gate && <a href={gate}>Fazer o treino quando estiver online</a>}
      </section>
    );
  }

  return (
    <>
      <Article packet={packet} />
      <section aria-label="Questões da aula">
        <h2>Pratique com cinco questões</h2>
        {packet.questions.map((question) => (
          <Question key={question.id} item={question} lesson={id} />
        ))}
      </section>
    </>
  );
}
