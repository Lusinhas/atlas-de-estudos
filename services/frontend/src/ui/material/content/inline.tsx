import { type MarkupNode, parseAtlasMarkup } from "@atlas/core";
import { createElement, Fragment } from "react";

import { type NoteCalls, preceding } from "../notes/calls";
import { locatedText } from "../typography/locator";
import { Formula } from "./formula";

export { Formula } from "./formula";

export function Inline({ text, notes }: { text: string; notes?: NoteCalls }) {
  return <InlineNodes nodes={parseAtlasMarkup(text)} depth={0} notes={notes} />;
}

interface Tree {
  nodes: MarkupNode[];
  depth: number;
  notes?: NoteCalls;
  lead?: string;
}

function InlineNodes({ nodes, depth, notes, lead = "" }: Tree) {
  let taken = 0;

  return nodes.map((node, i) => {
    const before = notes ? (i ? preceding(nodes[i - 1]) : lead) : "";

    if (node.type === "text") {
      const value = node.value.slice(taken);
      taken = 0;

      return (
        <Fragment key={i}>
          {notes ? notes.text(value, before) : locatedText(value)}
        </Fragment>
      );
    }

    if (node.type === "math") {
      const next = nodes[i + 1];
      const tail = next?.type === "text" ? next.value : "";
      const punctuation = !node.display && /^[,.;:!?…%‰)\]}»”’]+/u.exec(tail)?.[0];
      const formula = (
        <Formula
          key={i}
          tex={node.tex}
          display={node.display}
          proseAfter={node.display && /\S/u.test(tail)}
        />
      );

      if (punctuation) {
        taken = punctuation.length;

        return (
          <span className="joinedFormula" key={i}>
            {formula}
            {punctuation}
          </span>
        );
      }

      return formula;
    }

    if (depth >= 64) {
      return null;
    }

    if (notes && node.type === "sup" && node.children.length === 1) {
      const first = node.children[0];
      const link = first?.type === "text" && notes.mark(first.value, before);

      if (link) {
        return <Fragment key={i}>{link}</Fragment>;
      }
    }

    return createElement(
      node.type === "underline" ? "u" : node.type,
      { key: i },
      <InlineNodes
        nodes={node.children}
        depth={depth + 1}
        notes={notes}
        lead={before}
      />,
    );
  });
}
