import { type Assets, Inline, Material } from "@/ui/material";
import { Icon } from "@/ui/symbols";
import { PromptReading } from "../support";
import type { Rubric } from "./selection";

export function GeneralGuidance({
  rubric,
  assets,
}: {
  rubric: Rubric;
  assets: Assets;
}) {
  const { title, message } = notice(rubric.notice.text);

  return (
    <>
      {rubric.introduction.length > 0 && (
        <div className="guidanceIntro">
          <Material blocks={rubric.introduction} assets={assets} />
        </div>
      )}
      <section className="guidanceRules">
        <h4>
          <Icon name="notice" size={17} />
          <Inline text={title} />
        </h4>
        <div className="guidanceRuleBody">
          {message && (
            <p>
              <Inline text={message} />
            </p>
          )}
          <Material blocks={[rubric.rules]} assets={assets} />
        </div>
      </section>
      {rubric.remaining.length > 0 && (
        <PromptReading blocks={rubric.remaining} assets={assets} />
      )}
    </>
  );
}

function notice(text: string) {
  const match = /^(?:\[b\])?atenção(?:\[\/b\])?\s*[−–—:-]\s*(.+)$/iu.exec(text.trim());
  const body = match?.[1];

  if (!body) {
    return { title: text };
  }

  return {
    title: "Atenção",
    message: body.charAt(0).toLocaleUpperCase("pt-BR") + body.slice(1),
  };
}
