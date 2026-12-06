import { type Gallery, Material } from "~/features/notebook/shared/figures";
import type { Question } from "~/features/offline";
import type { Block } from "~/features/reading/publication";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { AtlasIcon, PanelSummary } from "~/ui/elements";
import { emphasis, passages } from "./pieces";

export function Support({ blocks, images }: { blocks: Block[]; images: Gallery }) {
  return keyed(passages(blocks)).map(({ key, value }) => {
    const { title, citation } = value;
    const heading = title && <Prose compact text={emphasis(title)} />;

    if (!value.blocks.length && title) {
      return (
        <p className="nb-direction" key={key}>
          {heading}
        </p>
      );
    }

    const contents = (
      <>
        <div className="nb-supportbody">
          {keyed(value.blocks).map(({ key, value: block }) =>
            block.type === "quote" ? (
              <blockquote key={key}>
                <RichText value={emphasis(block.text ?? "")} />
              </blockquote>
            ) : (
              <Material
                key={key}
                value={block.text ? { ...block, text: emphasis(block.text) } : block}
                images={images}
              />
            ),
          )}
        </div>
        {citation && (
          <footer className="nb-attribution">
            <RichText value={emphasis(citation)} />
          </footer>
        )}
      </>
    );

    if (title && value.blocks.length >= 6) {
      return (
        <details className="nb-support disclosure" key={key}>
          <PanelSummary className="press-feedback">
            <span>{heading}</span>
            <span className="nb-toggle">
              <span className="nb-expand">Ler texto</span>
              <span className="nb-collapse">Recolher texto</span>
              <AtlasIcon name="down" size={16} />
            </span>
          </PanelSummary>
          <div className="disclosure-content">{contents}</div>
        </details>
      );
    }

    return (
      <section className="nb-support" key={key}>
        {title && <h3>{heading}</h3>}
        {contents}
      </section>
    );
  });
}

export function Resolution({ item, images }: { item: Question; images: Gallery }) {
  return (
    <details className="nb-support disclosure">
      <PanelSummary className="press-feedback">
        Conferir resolução <AtlasIcon name="down" size={16} />
      </PanelSummary>
      <div className="disclosure-content">
        <div className="nb-supportbody">
          <p>Gabarito: {item.answer}</p>
          <h3>{item.solution?.title ?? "Como resolver"}</h3>
          <Material images={images} value={item.solution?.steps} />
          {item.solution?.parts?.map((part) => (
            <section key={part.label ?? JSON.stringify(part)}>
              {part.label && <strong>{part.label}</strong>}
              <Material images={images} value={part.blocks ?? part.steps} />
            </section>
          ))}
          <Material images={images} value={item.solution?.why} />
        </div>
      </div>
    </details>
  );
}
