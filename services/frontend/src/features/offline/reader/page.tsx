import { Exercise } from "~/features/offline/questions";
import { Chapters } from "./chapters";
import { usePacket } from "./packet";

export function Reader({ id }: { id: string }) {
  const { packet, images, error } = usePacket(id);
  const lesson = packet?.lesson.lesson;

  return (
    <div className="nb-reading">
      <header className="nb-readerbar">
        <div>
          <strong>Atlas de Estudos</strong>
          <a href="/caderno/sem-rede">Aulas baixadas</a>
        </div>
      </header>
      <main className="nb-reader" id="conteudo" tabIndex={-1}>
        {packet && lesson ? (
          <>
            <article className="nb-paper">
              <p>
                {lesson.course?.title} · {lesson.readingMinutes} min de leitura
              </p>
              <h1>{lesson.title}</h1>
              <p>{lesson.subtitle}</p>
              <Chapters packet={packet} images={images} />
            </article>
            <section className="nb-paper" aria-label="Questões da aula">
              <h2>Pratique com cinco questões</h2>
              {packet.questions.map((item) => (
                <Exercise item={item} images={images} key={item.id} />
              ))}
            </section>
          </>
        ) : (
          <section className="nb-paper nb-reader-status">
            <h1>{id ? "Leitura sem rede" : "Aulas baixadas"}</h1>
            {id ? (
              <p role="status">{error || "Abrindo aula…"}</p>
            ) : (
              <a href="/caderno/sem-rede">Gerenciar downloads quando estiver online</a>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
