import type { Chapter } from "~/features/reading/content/chapters";
import { ReadingText } from "~/features/reading/materials";
import { AtlasIcon, Icon } from "~/ui/elements";

export function Method({ chapters }: { chapters: Chapter[] }) {
  const [introduction, ...steps] = chapters;

  return (
    <article className="st-panel st-paper st-method">
      <header id={introduction.id} className="st-head">
        <h3>
          <span className="st-glyph">
            <AtlasIcon name="compass" size={16} />
          </span>
          {introduction.title}
        </h3>
        {!!introduction.blocks.length && <ReadingText blocks={introduction.blocks} />}
      </header>
      {steps.map((step) => (
        <section key={step.id} id={step.id}>
          <h4>{step.title}</h4>
          {step.blocks.map((block, i) => (
            <div
              key={block.id ?? `${step.id}-${i}`}
              data-role={block.role === "note" ? "note" : undefined}
            >
              {block.role === "note" && <Icon name="note" size={16} />}
              <ReadingText blocks={[block]} />
            </div>
          ))}
        </section>
      ))}
    </article>
  );
}
