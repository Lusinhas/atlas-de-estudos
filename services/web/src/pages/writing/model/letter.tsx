import type { ContentBlock } from "@atlas/core";
import { plainTextFromMarkup } from "@atlas/core/markup";
import { Inline, Material } from "@/ui/material";

const date = /^[\p{L}][\p{L}\p{M}\s.'’-]*,\s*\d{1,2}\s+de\s+\p{L}+\s+de\s+\d{4}[.]?$/iu;
const greeting =
  /^(?:estimad[oa]s?|prezad[oa]s?|car[oa]s?|querid[oa]s?|senhor(?:a|es|as)?)\s+[^.!?\n]{1,70}[,:]$/iu;
const farewell =
  /^(?:com (?:afeto|carinho|um abraço|estima)|atenciosamente|cordialmente|(?:um )?abraço|saudações)[,.!]?$/iu;

export function ModelText({
  genre,
  blocks,
}: {
  genre: string | null;
  blocks: ContentBlock[];
}) {
  const dateline = paragraph(blocks[0]);
  const salutation = paragraph(blocks[1]);
  const closing = paragraph(blocks.at(-2));
  const signature = paragraph(blocks.at(-1));

  if (
    !/^carta\b/iu.test(genre ?? "") ||
    blocks.length < 5 ||
    !dateline ||
    !salutation ||
    !closing ||
    !signature ||
    !date.test(plainTextFromMarkup(dateline)) ||
    !greeting.test(plainTextFromMarkup(salutation)) ||
    !farewell.test(plainTextFromMarkup(closing)) ||
    !/^[^.!?\n]{1,75}$/u.test(plainTextFromMarkup(signature))
  ) {
    return <Material blocks={blocks} />;
  }

  return (
    <div className="letterPaper">
      <p className="letterDate">
        <Inline text={dateline} />
      </p>
      <p className="letterGreeting">
        <Inline text={salutation} />
      </p>
      <Material blocks={blocks.slice(2, -2)} />
      <div className="letterClosing">
        <p>
          <Inline text={closing} />
        </p>
        <p>
          <Inline text={signature} />
        </p>
      </div>
    </div>
  );
}

function paragraph(block: ContentBlock | undefined) {
  return block?.type === "paragraph" && block.role === "body" ? block.text : undefined;
}
