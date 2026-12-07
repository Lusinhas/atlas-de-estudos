import type { Reference } from "~/features/writing/reader";
import { AtlasIcon } from "~/ui/elements";
import { Content } from "./content";

export function ReferenceCard({ item }: { item: Reference }) {
  return (
    <details className="disclosure wr-ref" data-panel-colors>
      <summary className="list-row wr-row">
        <span className="wr-row-body">
          {item.author && (
            <span className="meta">
              <span>{item.author}</span>
            </span>
          )}
          <strong>{item.name}</strong>
        </span>
        <span className="button small wr-fold" aria-hidden="true">
          <AtlasIcon name="down" size={16} />
        </span>
      </summary>
      <div className="disclosure-content">
        <Content item={item} />
      </div>
    </details>
  );
}
