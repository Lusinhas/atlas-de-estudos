import { keyed } from "~/ui/common/keys";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";

export function WorkedAnswer({ text, title }: { text?: string; title?: string }) {
  const units = text?.match(/[^.!?]+[.!?]+(?:[”’])?|[^.!?]+$/gu) ?? [];
  const classes: { number: string; statement: string }[] = [];
  for (const sentence of units) {
    const entry = /^([IVXLCDM]+)\s+(.+)$/su.exec(sentence.trim());
    if (!entry) {
      break;
    }

    classes.push({ number: entry[1], statement: entry[2] });
  }

  return (
    <aside className="st-worked-answer">
      <strong className="st-label">
        <Icon name="correct" size={16} />
        {title}
      </strong>
      {classes.length > 1 ? (
        <>
          <dl>
            {keyed(classes).map(({ key, value: result }) => (
              <div key={key}>
                <dt>{result.number}</dt>
                <dd>
                  <Prose compact text={result.statement} />
                </dd>
              </div>
            ))}
          </dl>
          <Prose text={units.slice(classes.length).join("").trim()} />
        </>
      ) : (
        <Prose text={text} />
      )}
    </aside>
  );
}
