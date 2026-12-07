import { Desk } from "~/features/writing/draft";
import { Sheet } from "~/features/writing/reader";
import { Frame, Head } from "~/ui/practice";
import content from "./content.json";

export const activityPath = "/redacoes/atividades/convocacao-comunitaria";
export const activityTitle = content.title;

export function Activity() {
  return (
    <Frame
      kind="writing"
      trail={[
        { label: "Oficina de redação", href: "/redacoes" },
        { label: content.title },
      ]}
    >
      <Head
        title={content.title}
        description={content.description}
        meta={["Atividade guiada", "Adaptada pelo Atlas"]}
      />
      <Desk id="convocacao-comunitaria" title={content.title} path={activityPath}>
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
              <a href={section.source.url} target="_blank" rel="noreferrer">
                {section.source.text}
              </a>
            </figcaption>
          </figure>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet kind="instruction" title={section.heading}>
      <div className="rich">{paragraphs}</div>
      <ol className="wr-prompts" type="a">
        {section.prompts.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ol>
    </Sheet>
  );
}
