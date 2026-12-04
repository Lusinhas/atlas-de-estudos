import { Link } from "react-router";

import { Inline } from "@/ui/material";
import { Icon } from "@/ui/symbols";
import type { Chapter } from "../structure";
import { reviewTarget } from "./links";

export function PreviousStudy({ chapter }: { chapter: Chapter }) {
  const items = [
    ...new Set(
      chapter.blocks.flatMap((block) => (block.type === "list" ? block.items : [])),
    ),
  ];
  const only = items.length === 1 ? items[0] : undefined;
  const target = only ? reviewTarget(only) : undefined;
  const heading = <h3 id={chapter.id}>{chapter.title}</h3>;
  const symbol = (
    <span className="reviewSymbol">
      <Icon name="book" size={20} />
    </span>
  );

  if (only) {
    const content = (
      <>
        {symbol}
        <div className="reviewWords">
          {heading}
          <strong>
            <Inline text={only} />
          </strong>
        </div>
        {target && <Icon name="arrow" size={18} />}
      </>
    );

    return (
      <section className="previousStudy" aria-labelledby={chapter.id}>
        {target ? (
          <Link className="reviewDestination" to={target.href} viewTransition>
            {content}
          </Link>
        ) : (
          <div className="reviewDestination">{content}</div>
        )}
      </section>
    );
  }

  return (
    <section className="previousStudy" aria-labelledby={chapter.id}>
      <div className="reviewGroup">
        {symbol}
        <div className="reviewWords">
          {heading}
          <ul>
            {items.map((label) => {
              const link = reviewTarget(label);

              return (
                <li key={label}>
                  {link ? (
                    <Link to={link.href} viewTransition>
                      <span>
                        <Inline text={label} />
                      </span>
                      <Icon name="arrow" size={17} />
                    </Link>
                  ) : (
                    <Inline text={label} />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
