import type { ContentBlock } from "@atlas/core";
import { Disclosure } from "../../actions/control";
import { readingBlocks } from "../assessment/sequence";
import { MaterialReading } from "../content/blocks";
import type { Assets } from "../media/assets";
import { FigurePreview } from "../media/frame";
import { printedDocuments } from "../typography/imprint";
import { credited, instruction } from "./boundaries";
import { type Document, documents, type ReadingNode } from "./group";

export function SupportingMaterial({
  blocks,
  assets,
  example = false,
}: {
  blocks: ContentBlock[];
  assets: Assets;
  example?: boolean;
}) {
  const named = printedDocuments(blocks);
  const nodes = documents(readingBlocks(named, true), true);
  const standalone =
    nodes.filter((node) => node.type === "document").length === 1 &&
    nodes.every((node) => node.type === "document" || node.type === "paragraph");
  const fold = example ? "example" : standalone ? "question" : undefined;
  const material = (
    <FigurePreview value>
      <MaterialReading
        nodes={wrapReadings(nodes)}
        assets={assets}
        support
        fold={fold}
        packet
      />
    </FigurePreview>
  );

  return !example && !standalone ? (
    <Disclosure title="Material de apoio" className="questionSupport" open>
      {material}
    </Disclosure>
  ) : (
    material
  );
}

function wrapReadings(nodes: Array<ReadingNode | Document>) {
  const result: Array<ReadingNode | Document> = [];
  let body: ReadingNode[] = [];
  let finished = false;

  function flush() {
    if (body.some(isReading)) {
      result.push({ type: "document", body });
    } else {
      result.push(...body);
    }

    body = [];
    finished = false;
  }

  for (const node of nodes) {
    if (
      node.type === "document" ||
      node.type === "dictionary" ||
      node.type === "divider" ||
      node.type === "theme" ||
      (node.type === "paragraph" && node.role === "question") ||
      ((node.type === "paragraph" || node.type === "heading") && instruction(node.text))
    ) {
      flush();
      result.push(node);
      continue;
    }

    const note = node.type === "paragraph" && node.role === "note";
    const next = node.type === "heading";

    if (
      (finished && node.type !== "source" && !note) ||
      (next && body.some(isReading))
    ) {
      flush();
    }

    body.push(node);
    finished ||= credited(node);
  }

  flush();

  return result;
}

function isReading(node: ReadingNode) {
  if (node.type === "source" || node.type === "heading") {
    return false;
  }

  return (
    node.type !== "paragraph" ||
    (node.role !== "question" && node.role !== "note" && !instruction(node.text))
  );
}
