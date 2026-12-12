import { Desk } from "~/features/writing/draft";
import { Sheet } from "~/features/writing/reader";
import { Citation, Frame, Head } from "~/ui/practice";
import content from "./content.json";

export const activityPath = "/redacoes/atividades/convocacao-comunitaria";
export const activityTitle = content.title;

export function Activity({ copy }: { copy: string | null }) {
  return (
    <Frame
      kind="writing"
      trail={[
        { label: "Oficina de redação", href: "/redacoes" },
        { label: content.title },
      ]}
    >
      <Head title={content.title} description={content.description} />
      <Desk
        id="convocacao-comunitaria"
        title={content.title}
        path={activityPath}
        copy={copy}
      >
        {content.sections.map((section) => (
          <Material key={section.heading} section={section} />
        ))}
      </Desk>
    </Frame>
  );
}

function Material({ section }: { section: (typeof content.sections)[number] }) {
  const paragraphs = section.paragraphs.map((text) => <p key={text}>{text}</p>);

  if (section.source) {
    return (
      <Sheet kind="source" title={section.heading}>
        <div className="pr-reading">
          <figure>
            <div className="rich">{paragraphs}</div>
            <figcaption>
              <Citation text={section.source.text} href={section.source.url} />
            </figcaption>
          </figure>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet kind="instruction" title={section.heading}>
      <div className="wr-assignment">
        <section>
          <h4>Situação</h4>
          <div className="rich">{paragraphs}</div>
        </section>
        <section className="wr-task">
          <h4>Sua tarefa</h4>
          <p>{section.task}</p>
        </section>
        <h4>O que incluir no texto</h4>
      </div>
      <ol className="wr-prompts" type="a">
        {section.prompts.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ol>
    </Sheet>
  );
}
