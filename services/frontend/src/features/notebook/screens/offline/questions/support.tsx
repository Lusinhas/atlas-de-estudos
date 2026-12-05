import { type Gallery, Material } from "~/features/notebook/screens/shared/figures";
import type { Block } from "~/features/study/reader/publication";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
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
        <details className="nb-support" key={key}>
          <summary>
            {heading} <span className="nb-expand">Ler texto</span>
            <span className="nb-collapse">Recolher texto</span>
          </summary>
          {contents}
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
