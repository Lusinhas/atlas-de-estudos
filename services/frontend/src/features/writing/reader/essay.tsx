import { RichText } from "~/ui/content";
import { AtlasIcon } from "~/ui/elements";
import { Banner, Frame, Outside } from "~/ui/practice";
import type { Block } from "~/ui/practice/layout";
import { Reading, SourceCaption } from "~/ui/practice/layout/blocks";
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
      <section className="pr-writing-prompt" aria-label="Proposta de escrita">
        <WritingTitle />
        {sections(essay.context ?? []).map((s) => (
          <article
            className={`pr-card ${s.kind === "source" ? "pr-source" : `pr-activity pr-${s.kind}`}`}
            key={s.title ?? "introdução"}
          >
            {s.title && <h3>{s.title}</h3>}
            <EssayReading section={s} theme={essay.theme} />
          </article>
        ))}
        <Outside href={essay.sourceUrl}>
          <AtlasIcon name="exam" size={17} /> Abrir proposta original
        </Outside>
      </section>
      <Draft id={essay.slug ?? essay.id} title={essay.title} />
    </Frame>
  );
}

interface EssaySection {
  title?: string;
  kind: "source" | "instruction" | "theme";
  blocks: Block[];
}

function EssayReading({ section, theme }: { section: EssaySection; theme: string }) {
  const { blocks, kind } = section;
  const last = blocks.at(-1);
  const body = blocks.slice(0, -1);

  if (
    kind === "source" &&
    last?.type === "source" &&
    body.every((b) => b.type === "paragraph")
  ) {
    return (
      <div className="pr-reading">
        <figure>
          <RichText value={body} />
          <figcaption>
            <SourceCaption source={last} />
          </figcaption>
        </figure>
      </div>
    );
  }

  if (
    kind === "theme" &&
    theme &&
    last?.type === "paragraph" &&
    last.text?.trim() === theme.trim()
  ) {
    return (
      <>
        <Reading blocks={body} />
        <div className="pr-theme-subject">
          <RichText value={last} />
        </div>
      </>
    );
  }

  return <Reading blocks={blocks} />;
}

function sections(blocks: Block[]) {
  const result: EssaySection[] = [];

  for (const block of blocks) {
    if (block.type === "heading") {
      const title = block.text?.trim() ?? "";
      const kind = /^(?:proposta de )?redação$/iu.test(title) ? "theme" : "source";
      result.push({ title, kind, blocks: [] });
      continue;
    }

    let section = result.at(-1);

    if (
      !section ||
      (section.blocks.at(-1)?.type === "source" && block.type === "paragraph")
    ) {
      section = {
        title: section ? "Orientação de escrita" : undefined,
        kind: "instruction",
        blocks: [],
      };
      result.push(section);
    }

    section.blocks.push(block);
  }

  return result;
}
