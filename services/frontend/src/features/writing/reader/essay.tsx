import { Fact } from "~/features/practice/layout";
import { Desk } from "~/features/writing/draft";
import { External, reference, sourceAddress } from "~/features/writing/layout";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { type Block, Frame, Head, Reading } from "~/ui/practice";
import { Sheet, SourceReading, Subject } from "./blocks";
import type { Essay } from "./material";
import { type Part, parts } from "./parts";

interface EssayProps {
  essay: Essay;
  copy: string | null;
}

export function EssayPage({ essay, copy }: EssayProps) {
  const address = sourceAddress(essay.sourceUrl);

  return (
    <Frame
      kind="writing"
      trail={[
        { label: "Oficina de redação", href: "/redacoes" },
        { label: essay.title },
      ]}
    >
      <Head
        title={essay.title}
        meta={reference(essay.institution?.shortName, essay.year, essay.theme)}
      />
      <Desk
        id={essay.slug ?? essay.id}
        title={essay.title}
        path={`/redacoes/${encodeURIComponent(essay.id)}`}
        copy={copy}
      >
        {keyed(parts(essay.context ?? [])).map(({ key, value }) => (
          <Material key={key} part={value} theme={essay.theme} />
        ))}
        {address && (
          <footer className="wr-origin">
            <Fact label="Proposta original">{address}</Fact>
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
    </Frame>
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
