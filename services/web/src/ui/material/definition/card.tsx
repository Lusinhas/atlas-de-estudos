import { Icon } from "@/ui/symbols";
import { Inline } from "../content/inline";

interface Props {
  term: string;
  definition: string;
  id?: string;
}

export function Definition({ term, definition, id }: Props) {
  return (
    <dl className="lessonDefinition">
      <dt id={id}>
        <Icon name="book" size={18} />
        <span>
          <Inline text={term} />
        </span>
      </dt>
      <dd>
        <Inline text={definition} />
      </dd>
    </dl>
  );
}
