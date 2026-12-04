import { type Assets, Inline, Material } from "@/ui/material";
import { InsideFigure } from "@/ui/material/media/frame";
import type { Section } from "../prompt/sections";

interface Props {
  part: Section;
  author: { name: string; detail: string };
  assets: Assets;
}

export function Testimony({ part, author, assets }: Props) {
  return (
    <article className="promptTestimony" id={part.anchor}>
      <header>
        <h4>
          <Inline text={author.name} />
        </h4>
        {author.detail && (
          <p>
            <Inline text={author.detail} />
          </p>
        )}
      </header>
      <InsideFigure value>
        <Material blocks={part.blocks.slice(1)} assets={assets} />
      </InsideFigure>
    </article>
  );
}
