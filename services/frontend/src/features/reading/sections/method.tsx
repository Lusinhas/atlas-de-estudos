import { Compass } from "lucide-react";
import type { Chapter } from "~/features/reading/content/chapters";
import { ReadingText } from "~/features/reading/materials";
import { Icon } from "~/ui/elements";

export function Method({ chapters }: { chapters: Chapter[] }) {
  const [introduction, ...steps] = chapters;

  return (
    <article className="st-paper st-method">
      <header id={introduction.id}>
        <h3>
          <span className="st-book">
            <Compass size={19} strokeWidth={1.65} aria-hidden="true" />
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
              {block.role === "note" && <Icon name="note" size={14} />}
              <ReadingText blocks={[block]} />
            </div>
          ))}
        </section>
      ))}
    </article>
  );
}
