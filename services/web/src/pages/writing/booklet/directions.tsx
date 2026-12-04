import type { ContentBlock } from "@atlas/core";
import type { ReactNode } from "react";
import { type Assets, Material } from "@/ui/material";
import { Directions } from "../guidance";
import { keyed } from "../presentation";

type Items = Extract<ContentBlock, { type: "subitems" }>["items"];

export function BookletDirections({
  blocks,
  assets,
}: {
  blocks: ContentBlock[];
  assets: Assets;
}) {
  const content: ReactNode[] = [];
  let start = 0;

  for (const [i, block] of blocks.entries()) {
    if (block.type !== "subitems") {
      continue;
    }

    const ordered = ruleType(block.items);

    if (!ordered) {
      continue;
    }

    if (start < i) {
      content.push(
        <Directions key={start} blocks={blocks.slice(start, i)} assets={assets} />,
      );
    }

    content.push(
      <ol key={i} type={ordered} className="bookletRules">
        {keyed(block.items, (item) => item.label).map(({ item, key }) => (
          <li
            key={key}
            value={ordinal(item.label, ordered)}
            data-marker={marker(item.label)}
          >
            <Material blocks={item.blocks} assets={assets} />
          </li>
        ))}
      </ol>,
    );
    start = i + 1;
  }

  if (start < blocks.length) {
    content.push(
      <Directions key={start} blocks={blocks.slice(start)} assets={assets} />,
    );
  }

  return <div className="bookletDirections">{content}</div>;
}

function ruleType(items: Items) {
  if (items.every(({ label }) => /^\d+[.)]?$/u.test(label.trim()))) {
    return "1";
  }

  return items.every(({ label }) => /^[a-z][.)]?$/u.test(label.trim())) ? "a" : null;
}

function ordinal(label: string, type: "1" | "a") {
  return type === "1" ? parseInt(label, 10) : label.trim().charCodeAt(0) - 96;
}

function marker(label: string) {
  const value = label.trim();

  return /[.)]$/u.test(value) ? value : value + ".";
}
