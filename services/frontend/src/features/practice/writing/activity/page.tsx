import { Banner, Frame } from "~/features/practice/ui";
import { Draft, WritingTitle } from "~/features/practice/writing/reader/draft";
import content from "./content.json";

export const activityPath = "/redacoes/atividades/convocacao-comunitaria";
export const activityTitle = content.title;
export function Activity() {
  return (
    <Frame wide label="Oficina de redação" back="/redacoes">
      <Banner
        compact
        title={content.title}
        description={content.description}
        art="proposal.png"
      />
      <section aria-label="Proposta de escrita">
        <WritingTitle />
        {content.sections.map((section) => (
          <article className="pr-card pr-activity" key={section.heading}>
            <h3>{section.heading}</h3>
            {section.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {section.prompts.length > 0 && (
              <ol type="a">
                {section.prompts.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ol>
            )}
            {section.source && (
              <a target="_blank" rel="noreferrer" href={section.source.url}>
                {section.source.text}
              </a>
            )}
          </article>
        ))}
      </section>
      <Draft id="convocacao-comunitaria" title={content.title} />
    </Frame>
  );
}
