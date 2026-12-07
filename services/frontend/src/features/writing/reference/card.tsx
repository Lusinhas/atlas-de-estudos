import type { Reference } from "~/features/writing/reader";
import { AtlasIcon } from "~/ui/elements";
import { Content } from "./content";

export function ReferenceCard({ item }: { item: Reference }) {
  return (
    <details className="disclosure wr-ref" data-panel-colors>
      <summary>
        <span className="wr-ref-title">
          <strong>{item.name}</strong>
          {item.author && (
            <span className="pr-line">
              <span>{item.author}</span>
            </span>
          )}
        </span>
        <span className="wr-fold" aria-hidden="true">
          <AtlasIcon name="down" size={16} />
        </span>
      </summary>
      <div className="disclosure-content">
        <Content item={item} />
      </div>
    </details>
  );
}
