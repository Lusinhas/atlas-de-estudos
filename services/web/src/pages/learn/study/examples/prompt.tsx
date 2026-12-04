import { type ContentBlock, plainTextFromMarkup } from "@atlas/core";
import { Material } from "@/ui/material/content/blocks";
import { ReadingParagraph } from "@/ui/material/enumeration";
import { Items, lines, paragraphs } from "../text";
import type { Example } from "../types";

export function supportBlocks(item: Example): ContentBlock[] {
  const strings = paragraphs(item.support ?? "");
  const first = strings[0];
  const titled =
    first &&
    item.credit &&
    strings.length > 1 &&
    /^[\p{Lu}\d][^.!?:;\n]{0,72}$/u.test(plainTextFromMarkup(first));
  const blocks: ContentBlock[] = strings.map((text, i) =>
    i === 0 && titled
      ? { type: "heading", level: 3, text }
      : { type: "paragraph", role: "body", text },
  );

  if (item.credit) {
    blocks.push({ type: "source", text: item.credit });
  }

  return blocks;
}

export function ExamplePrompt({ text, multiple }: { text: string; multiple: boolean }) {
  const sections = paragraphs(text);
  const choices = text.match(/^([A-E])[).]\s+(.+)$/gmu);
  const first = choices?.[0];
  const options =
    first &&
    choices &&
    choices.length > 1 &&
    choices.every((choice, i) => choice[0] === String.fromCharCode(65 + i)) &&
    text.slice(text.indexOf(first)).trim().split(/\n+/u).length === choices.length;

  if (options && choices) {
    return (
      <div className="adaptedPrompt">
        <ReadingParagraph
          className="studyPrompt"
          text={text.slice(0, text.indexOf(first)).trim()}
        />
        <ol type="A" className="exampleOptions" aria-label="Alternativas">
          <Items text={choices.map((choice) => choice.slice(2).trim())} />
        </ol>
      </div>
    );
  }

  return multiple && sections.length > 1 ? (
    <div className="promptSubitems">
      <Material
        blocks={[
          {
            type: "subitems",
            items: sections.map((part, i) => ({
              label: i < 26 ? String.fromCharCode(97 + i) : String(i + 1),
              blocks: [{ type: "paragraph", role: "question", text: part }],
            })),
          },
        ]}
      />
    </div>
  ) : (
    lines(sections).map(({ key, value }) => (
      <ReadingParagraph key={key} className="studyPrompt" text={value} />
    ))
  );
}
