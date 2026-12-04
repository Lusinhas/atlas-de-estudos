import { Inline } from "../content/inline";
import type { NoteCalls } from "../notes/calls";
import { useDisplays } from "../slices";
import { printedLines } from "../typography/lines";
import { romanItems } from "./roman";

interface Props {
  text: string;
  className?: string;
  notes?: NoteCalls;
}

export function ReadingParagraph(props: Props) {
  const parts = useDisplays(props.text, (text) => <Paragraph {...props} text={text} />);

  return parts ?? <Paragraph {...props} />;
}

function Paragraph({ text, className, notes }: Props) {
  const list = romanItems(text);

  if (!list) {
    return (
      <p className={className} data-lines={printedLines(text)}>
        <Inline text={text} notes={notes} />
      </p>
    );
  }

  return (
    <div className={className} data-enumerated="roman">
      {list.intro && (
        <p>
          <Inline text={list.intro} notes={notes} />
        </p>
      )}
      <ol type="I">
        {list.items.map((item) => (
          <li key={item.marker}>
            <Inline text={item.text} notes={notes} />
          </li>
        ))}
      </ol>
      {list.tail && (
        <p>
          <Inline text={list.tail} notes={notes} />
        </p>
      )}
    </div>
  );
}
