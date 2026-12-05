import type { CalloutBlock } from "@atlas/core";

import { Inline } from "@/ui/material";
import { AnswerText } from "@/ui/material/enumeration/classification";
import { Icon, type SymbolName } from "@/ui/symbols";

import { LessonRecap } from "./recap.tsx";

const symbols = {
  example: "book",
  reminder: "notebook",
  note: "write",
  info: "compass",
  success: "check",
  warning: "question",
  danger: "close",
} satisfies Record<string, SymbolName>;

export function LessonNote({ block }: { block: CalloutBlock }) {
  const recap = block.title?.trim().match(/^Retomada:\s*(\S[\s\S]*)$/iu);
  const title = recap?.[1];

  if (title) {
    return <LessonRecap title={title} text={block.text} />;
  }

  const role = purpose(block);

  if (["example", "reminder", "success"].includes(role) && block.title) {
    return (
      <aside className={`lessonAnnotation ${role}`}>
        <strong>
          <Icon name={symbols[role]} size={17} />
          <Inline text={block.title} />
        </strong>
        {role === "success" ? (
          <AnswerText text={block.text} />
        ) : (
          <p>
            <Inline text={block.text} />
          </p>
        )}
      </aside>
    );
  }

  return (
    <aside className={`lessonAnnotation ${role}`}>
      <Icon name={symbols[role]} size={22} />
      <div>
        {block.title && (
          <strong>
            <Inline text={block.title} />
          </strong>
        )}
        <p>
          <Inline text={block.text} />
        </p>
      </div>
    </aside>
  );
}

function purpose(block: CalloutBlock) {
  const title = block.title?.trim().toLocaleLowerCase("pt-BR");

  if (title === "exemplo") {
    return "example";
  }

  return title === "para lembrar" ? "reminder" : block.tone;
}
