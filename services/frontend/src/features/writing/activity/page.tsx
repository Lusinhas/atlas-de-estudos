import { Draft, WritingTitle } from "~/features/writing/reader/draft";
import { Banner, Frame } from "~/ui/practice";
import content from "./content.json";

export const activityPath = "/redacoes/atividades/convocacao-comunitaria";
export const activityTitle = content.title;
export function Activity() {
  return (
    <Frame label="Oficina de redação" back="/redacoes">
      <Banner
        compact
        title={content.title}
        description={content.description}
        art="proposal.png"
      />
      <section aria-label="Proposta de escrita">
        <WritingTitle />
        {content.sections.map((section) => (
          <Material key={section.heading} section={section} />
        ))}
      </section>
      <Draft id="convocacao-comunitaria" title={content.title} />
    </Frame>
  );
}

function Material({ section }: { section: (typeof content.sections)[number] }) {
  const paragraphs = section.paragraphs.map((text) => <p key={text}>{text}</p>);

  if (section.source) {
    return (
      <article className="pr-card pr-source">
        <h3>{section.heading}</h3>
        <div className="pr-reading">
          <figure>
            <div className="pr-support">{paragraphs}</div>
            <figcaption>
              <a href={section.source.url} target="_blank" rel="noreferrer">
                {section.source.text}
              </a>
            </figcaption>
          </figure>
        </div>
      </article>
    );
  }

  return (
    <article className="pr-card pr-activity">
      <h3>{section.heading}</h3>
      {paragraphs}
      <ol type="a">
        {section.prompts.map((text) => (
          <li key={text}>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </article>
  );
}
