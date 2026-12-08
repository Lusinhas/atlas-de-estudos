import { Box } from "~/features/reading/boxes";
import type { Chapter } from "~/features/reading/content/chapters";
import { ReadingText } from "~/features/reading/materials";
import { Icon } from "~/ui/elements";

export function Method({ chapters }: { chapters: Chapter[] }) {
  const [introduction, ...steps] = chapters;

  return (
    <Box
      tag="article"
      id={introduction.id}
      title={introduction.title}
      icon="compass"
      className="st-section st-method"
      bare
    >
      <div className="sheet-body st-paper st-prose">
        {!!introduction.blocks.length && <ReadingText blocks={introduction.blocks} />}
        {steps.map((step) => (
          <section key={step.id} id={step.id}>
            <h3>{step.title}</h3>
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
      </div>
    </Box>
  );
}
