import type { Chapter } from "~/features/study/reader/content/chapters";
import { RichText } from "~/ui/content";
import { Icon } from "~/ui/elements";

export function Method({ chapters }: { chapters: Chapter[] }) {
  const [introduction, ...steps] = chapters;

  return (
    <article className="st-paper st-method">
      <header id={introduction.id}>
        <h3>
          <span className="st-book">
            <Icon name="track" size={15} />
          </span>
          {introduction.title}
        </h3>
        {!!introduction.blocks.length && <RichText value={introduction.blocks} />}
      </header>
      {steps.map((step) => (
        <section key={step.id} id={step.id}>
          <h4>{step.title}</h4>
          {step.blocks.map((block, i) => (
            <div
              key={block.id ?? `${step.id}-${i}`}
              data-role={block.role === "note" ? "note" : undefined}
            >
              {block.role === "note" && <Icon name="note" size={14} />}
              <RichText value={block} />
            </div>
          ))}
        </section>
      ))}
    </article>
  );
}
