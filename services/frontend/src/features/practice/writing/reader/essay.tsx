import { Banner, Frame, Outside } from "~/features/practice/ui";
import type { Block } from "~/features/practice/ui/layout";
import { Reading } from "~/features/practice/ui/layout/blocks";
import { Icon } from "~/ui/elements";
import { Draft, WritingTitle } from "./draft";
import type { Essay } from "./material";

export function EssayPage({ essay }: { essay: Essay }) {
  return (
    <Frame label="Oficina de redação" back="/redacoes">
      <Banner
        title={essay.title}
        compact
        art="proposal.png"
        description={[essay.institution?.shortName, essay.year]
          .filter(Boolean)
          .join(" · ")}
      />
      <section aria-label="Proposta de escrita">
        <WritingTitle />
        {sections(essay.context ?? []).map((s) => (
          <article
            className={`pr-card ${s.title === "Orientação de escrita" ? "pr-activity" : "pr-source"}`}
            key={s.title}
          >
            <h3>{s.title}</h3>
            <Reading blocks={s.blocks} />
          </article>
        ))}
        <Outside href={essay.sourceUrl}>
          <Icon name="exam" size={17} /> Abrir proposta original
        </Outside>
      </section>
      <Draft id={essay.slug ?? essay.id} title={essay.title} />
    </Frame>
  );
}

function sections(blocks: Block[]) {
  const result: { title: string; blocks: Block[] }[] = [];

  for (const block of blocks) {
    if (block.type === "heading") {
      result.push({ title: block.text ?? "", blocks: [] });
      continue;
    }

    let section = result.at(-1);

    if (
      !section ||
      (section.blocks.at(-1)?.type === "source" && block.type === "paragraph")
    ) {
      section = { title: "Orientação de escrita", blocks: [] };
      result.push(section);
    }

    section.blocks.push(block);
  }

  return result;
}
