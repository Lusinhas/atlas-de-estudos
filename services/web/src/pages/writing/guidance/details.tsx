import type { ContentBlock } from "@atlas/core";
import type { ReactNode } from "react";

import { type Assets, Inline } from "@/ui/material";
import { Definition } from "@/ui/material/definition";
import { Icon } from "@/ui/symbols";
import { PromptReading } from "../support";
import { genreNote } from "./selection";

interface Props {
  blocks: ContentBlock[];
  assets: Assets;
}

const marker = /^(?:\[b\])?atenção(?:\[\/b\])?\s*[:−–—-]\s*(?:\[\/b\])?\s*/iu;

export function Directions({ blocks, assets }: Props) {
  const content: ReactNode[] = [];
  let start = 0;

  for (const [i, block] of blocks.entries()) {
    const definition = genreNote(block);
    const text = block.type === "paragraph" && block.text.trim();
    const message = text && marker.test(text) ? text.replace(marker, "") : "";

    if (!definition && !message) {
      continue;
    }

    if (i > start) {
      content.push(
        <PromptReading key={start} blocks={blocks.slice(start, i)} assets={assets} />,
      );
    }

    content.push(
      definition ? (
        <div key={i} className="genreDefinition">
          <Definition {...definition} />
        </div>
      ) : (
        <aside key={i} className="writingNotice">
          <Icon name="notice" size={18} />
          <p>
            <strong>Atenção</strong>{" "}
            <Inline
              text={message.charAt(0).toLocaleUpperCase("pt-BR") + message.slice(1)}
            />
          </p>
        </aside>
      ),
    );
    start = i + 1;
  }

  if (start < blocks.length) {
    content.push(
      <PromptReading key={start} blocks={blocks.slice(start)} assets={assets} />,
    );
  }

  return <div className="writingDirections">{content}</div>;
}
