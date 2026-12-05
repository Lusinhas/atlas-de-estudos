import type { ContentBlock } from "@atlas/core";
import { Formula } from "../content/formula";

type Block = Extract<ContentBlock, { type: "formula" }>;
const conjunction = /\\quad\s*\\text\{e\}\s*\\quad/u;
const assignment = /^\s*[a-zA-Z](?:\([a-zA-Z]\))?\s*=/u;

export function PrintedEquation({
  block,
  support,
}: {
  block: Block;
  support: boolean;
}) {
  const parts = block.display && support ? block.tex.split(conjunction) : [];
  const paired = parts.length === 2 && parts.every((part) => assignment.test(part));

  return (
    <div className="equation">
      {paired ? (
        <div className="equationPair">
          {parts.map((tex, i) => (
            <span className="equationMember" key={i === 0 ? "first" : "second"}>
              {i > 0 && <span>e</span>}
              <Formula tex={tex.trim()} display />
            </span>
          ))}
        </div>
      ) : (
        <Formula tex={block.tex} display={block.display} flow />
      )}
      {block.label && <small>{block.label}</small>}
    </div>
  );
}
