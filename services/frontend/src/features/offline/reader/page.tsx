import { useEffect, useState } from "react";
import { resolveReader } from "~/features/notebook/owner";
import { downloads, type Item, readerUrl } from "~/features/offline";
import { size } from "~/features/offline/library/state";
import { Exercise } from "~/features/offline/questions";
import { Brand } from "~/ui/brand";
import { Icon, PageHeader } from "~/ui/elements";
import { Chapters } from "./chapters";
import { usePacket } from "./packet";

const manager = "/caderno/sem-rede";

export function Reader({ id }: { id: string }) {
  return (
    <div className="nb-reading" data-area="notebook">
      <Bar lesson={!!id} />
      <main className="nb-reader" id="conteudo" tabIndex={-1}>
        {id ? <Lesson id={id} /> : <Library />}
      </main>
    </div>
  );
}

function Lesson({ id }: { id: string }) {
  const { packet, images, error } = usePacket(id);
  const lesson = packet?.lesson.lesson;
  const minutes = lesson?.readingMinutes;

  if (!packet || !lesson) {
    return (
      <section className="nb-box nb-reader-status">
        <h1>Leitura sem rede</h1>
        <p role="status">{error || "Abrindo aula…"}</p>
      </section>
    );
  }

  return (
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
  );
}

function Library() {
  const items = useLibrary();

  return (
    <section className="nb-box nb-reader-status" aria-labelledby="nb-library-title">
      <h1 id="nb-library-title">Aulas baixadas</h1>
      {items === null && <p role="status">Consultando as aulas deste aparelho…</p>}
      {items?.length === 0 && <Nothing />}
      {!!items?.length && <Saved items={items} />}
    </section>
  );
}

function useLibrary() {
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    let valid = true;

    resolveReader()
      .then(() => downloads())
      .catch((): Item[] => [])
      .then((list) => valid && setItems(list));

    return () => {
      valid = false;
    };
  }, []);

  return items;
}

function Saved({ items }: { items: Item[] }) {
  return (
    <>
      <ul className="nb-rows nb-library arrive">
        {items.map((item) => (
          <li key={item.id}>
            <a className="row-link" href={readerUrl(item.id)}>
              <Icon name="lesson" size={20} />
              <span>
                <strong>{item.title}</strong>
                <small>{size(item.bytes)}</small>
              </span>
              <Icon name="arrow" size={16} />
            </a>
          </li>
        ))}
      </ul>
      <a className="button" href={manager}>
        <Icon name="download" size={16} />
        Gerenciar downloads quando estiver online
      </a>
    </>
  );
}

function Nothing() {
  return (
    <div className="empty arrive">
      <Icon name="download" size={20} />
      <h2>Nenhuma aula baixada neste aparelho</h2>
      <p>
        Com conexão, abra Estudar sem rede no caderno e baixe um conjunto para ler aqui
        sem internet.
      </p>
      <a className="button primary" href={manager}>
        <Icon name="download" size={16} />
        Baixar aulas para estudar sem rede
      </a>
    </div>
  );
}

function Bar({ lesson }: { lesson: boolean }) {
  return (
    <header className="nb-readerbar">
      <div className="nb-readerbar-inner">
        <Brand still />
        <span className="nb-reader-mode">
          <span className="led" aria-hidden="true" />
          Leitura sem rede
        </span>
        {lesson && (
          <a className="button small quiet" href={manager}>
            <Icon name="back" size={16} />
            Aulas baixadas
          </a>
        )}
      </div>
    </header>
  );
}
