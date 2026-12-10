import { useEffect, useState } from "react";
import { Box } from "~/features/notebook/layout";
import { downloads, type Item, readerUrl } from "~/features/offline";
import { size } from "~/features/offline/library/state";
import { Exercise } from "~/features/offline/questions";
import { resolveReader } from "~/features/sync/owner";
import { Brand } from "~/ui/brand";
import { Prose } from "~/ui/content/prose";
import { Icon, PageHeader } from "~/ui/elements";
import { EmptyState } from "~/ui/page";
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
        description={
          lesson.subtitle && <Prose compact="label" text={lesson.subtitle} />
        }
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
  const count = items?.length === 1 ? "1 aula" : `${items?.length} aulas`;

  return (
    <>
      <PageHeader
        area="notebook"
        titleId="nb-library-title"
        title="Aulas baixadas"
        description="As aulas guardadas neste aparelho abrem mesmo sem conexão."
      />
      <Box
        id="nb-device-title"
        title="Neste aparelho"
        meta={!!items?.length && <p>{count}</p>}
      >
        {items === null && (
          <p className="nb-note" role="status">
            Consultando as aulas deste aparelho…
          </p>
        )}
        {items?.length === 0 && <Nothing />}
        {!!items?.length && <Saved items={items} />}
      </Box>
    </>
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
      <footer className="sheet-foot">
        <a className="button small" href={manager}>
          <Icon name="download" size={16} />
          Gerenciar downloads quando estiver online
        </a>
      </footer>
    </>
  );
}

function Nothing() {
  const action = (
    <a className="button primary" href={manager}>
      <Icon name="download" size={16} />
      Baixar aulas para estudar sem rede
    </a>
  );

  return (
    <div className="arrive">
      <EmptyState
        icon="download"
        title="Nenhuma aula baixada neste aparelho"
        actions={action}
      >
        Com conexão, abra Estudar sem rede no caderno e baixe um conjunto para ler aqui
        sem internet.
      </EmptyState>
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
