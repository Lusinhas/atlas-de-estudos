import { keyed } from "~/ui/common/keys";
import { Prose } from "~/ui/content/prose";
import { AtlasIcon } from "~/ui/elements";
import type { Block } from "~/ui/practice/layout";
import { DocumentBody } from "./body";

export function Context({ blocks }: { blocks: Block[] }) {
  const documents: { title: string; body: Block[] }[] = [];

  for (const block of blocks) {
    if (block.type === "heading" && (block.level ?? 3) <= 3) {
      documents.push({ title: block.text || "Material de apoio", body: [] });
    } else {
      if (!documents.length) {
        documents.push({ title: "Material de apoio", body: [] });
      }

      documents[documents.length - 1].body.push(block);
    }
  }

  return keyed(documents).map(({ key, value }) => (
    <details className="pr-context disclosure" key={key} open>
      <summary>
        <span className="pr-context-icon">
          <AtlasIcon name="book" size={19} />
        </span>
        <h3>
          <Prose compact text={value.title} />
        </h3>
        <span className="pr-context-toggle">
          <span>Ler texto</span>
          <span>Recolher texto</span>
          <AtlasIcon name="down" size={16} />
        </span>
      </summary>
      <div className="disclosure-content">
        <div className="pr-document">
          <DocumentBody blocks={value.body} />
        </div>
      </div>
    </details>
  ));
}
