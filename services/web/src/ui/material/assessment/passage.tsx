import { Inline } from "../content/inline";
import { DictionaryFigure } from "../dictionary/figure";
import type { Passage } from "./recognition";

export function AssessmentPassage({ passage }: { passage: Passage }) {
  if (passage.type === "dictionary") {
    return <DictionaryFigure item={passage} />;
  }

  if (passage.type === "theme") {
    const [lead, theme] = passage.blocks;

    return (
      <div className="assessmentTheme">
        <p className={`paragraph ${lead.role}`}>
          <Inline text={lead.text} />
        </p>
        <p
          className="themeSubject"
          id={theme.type === "heading" ? theme.id : undefined}
        >
          <Inline text={theme.text} />
        </p>
      </div>
    );
  }

  const [lead, fragment, tail] = passage.blocks;

  return (
    <p className={`paragraph ${lead.role}`}>
      <Inline text={lead.text} />{" "}
      <span id={fragment.id}>
        <Inline text={fragment.text} />
      </span>{" "}
      <Inline text={tail.text} />
    </p>
  );
}
