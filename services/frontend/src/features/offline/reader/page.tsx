import { Exercise } from "~/features/offline/questions";
import { Icon, PageHeader } from "~/ui/elements";
import { Chapters } from "./chapters";
import { usePacket } from "./packet";

export function Reader({ id }: { id: string }) {
  const { packet, images, error } = usePacket(id);
  const lesson = packet?.lesson.lesson;
  const minutes = lesson?.readingMinutes;

  return (
    <div className="nb-reading" data-area="notebook">
      <Bar />
      <main className="nb-reader" id="conteudo" tabIndex={-1}>
        {packet && lesson ? (
          <>
            <PageHeader
              area="notebook"
              eyebrow={lesson.course?.title}
              title={lesson.title}
              description={lesson.subtitle}
              meta={minutes ? [`${minutes} min de leitura`] : []}
            />
            <article className="nb-lesson">
              <Chapters packet={packet} images={images} />
            </article>
            <section className="nb-practice" aria-labelledby="nb-practice-title">
              <h2 id="nb-practice-title">Pratique com cinco questões</h2>
              {packet.questions.map((item) => (
                <Exercise item={item} images={images} key={item.id} />
              ))}
            </section>
          </>
        ) : (
          <section className="nb-box nb-reader-status">
            <h1>{id ? "Leitura sem rede" : "Aulas baixadas"}</h1>
            {id ? (
              <p role="status">{error || "Abrindo aula…"}</p>
            ) : (
              <a className="button" href="/caderno/sem-rede">
                <Icon name="download" size={16} />
                Gerenciar downloads quando estiver online
              </a>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

function Bar() {
  return (
    <header className="nb-readerbar">
      <div className="nb-readerbar-inner">
        <span className="brand">
          <img src="/favicon.svg" width="32" height="32" alt="" />
          <span className="brand-name">
            Atlas<small>de estudos</small>
          </span>
        </span>
        <span className="nb-reader-mode">
          <span className="led" aria-hidden="true" />
          Leitura sem rede
        </span>
        <a className="button small quiet" href="/caderno/sem-rede">
          <Icon name="back" size={16} />
          Aulas baixadas
        </a>
      </div>
    </header>
  );
}
