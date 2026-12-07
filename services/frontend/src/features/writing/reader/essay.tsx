import { Desk } from "~/features/writing/draft";
import {
  External,
  Masthead,
  Meta,
  sourceAddress,
  WritingFrame,
} from "~/features/writing/layout";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import type { Block } from "~/ui/practice/layout";
import { Reading, SourceCaption } from "~/ui/practice/layout/blocks";
import { Sheet, Subject } from "./blocks";
import type { Essay } from "./material";
import { type Part, parts } from "./parts";

export function EssayPage({ essay }: { essay: Essay }) {
  const address = sourceAddress(essay.sourceUrl);

  return (
    <WritingFrame label="Oficina de redação" back="/redacoes">
      <Masthead
        eyebrow="Proposta de redação"
        title={essay.title}
        description={essay.theme || undefined}
        art="proposal.png"
      >
        <Meta items={[essay.institution?.shortName, essay.year]} />
      </Masthead>
      <Desk id={essay.slug ?? essay.id} title={essay.title}>
        {keyed(parts(essay.context ?? [])).map(({ key, value }) => (
          <Material key={key} part={value} theme={essay.theme} />
        ))}
        {address && (
          <footer className="actions wr-ref-foot">
            <Meta items={["Proposta original", address]} />
            <External
              href={essay.sourceUrl}
              label="Abrir proposta original (abre em nova aba)"
              className="button small"
            >
              Abrir proposta original
            </External>
          </footer>
        )}
      </Desk>
    </WritingFrame>
  );
}

function Material({ part, theme }: { part: Part; theme: string }) {
  const { blocks, kind, title } = part;
  const last = blocks.at(-1);

  if (kind === "source") {
    return (
      <Sheet kind={kind} title={title}>
        <SourceReading blocks={blocks} />
      </Sheet>
    );
  }

  if (kind === "theme" && last?.type === "paragraph" && isTheme(last, theme)) {
    return (
      <Sheet kind={kind} title={title}>
        <Reading blocks={blocks.slice(0, -1)} />
        <Subject>
          <RichText value={last} />
        </Subject>
      </Sheet>
    );
  }

  return (
    <Sheet kind={kind} title={title}>
      <Reading blocks={blocks} />
    </Sheet>
  );
}

function isTheme(block: Block, theme: string) {
  return !!theme && block.text?.trim() === theme.trim();
}

function SourceReading({ blocks }: { blocks: Block[] }) {
  const last = blocks.at(-1);
  const body = blocks.slice(0, -1);

  if (last?.type !== "source" || !body.every((block) => block.type === "paragraph")) {
    return <Reading blocks={blocks} />;
  }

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
