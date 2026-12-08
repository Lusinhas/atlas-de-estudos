import type { ReactNode, Ref } from "react";
import { FlatContext } from "~/features/reading/boxes";
import type { Mode } from "~/features/reading/modes";

interface Props {
  mode: Mode;
  place: string;
  name: string;
  tools: ReactNode;
  foot: ReactNode;
  body: Ref<HTMLDivElement>;
  label: Ref<HTMLParagraphElement>;
  children: ReactNode;
}

const labelId = "etapa-atual";

export function Stage({
  mode,
  place,
  name,
  tools,
  foot,
  body,
  label,
  children,
}: Props) {
  return (
    <section className="sheet reading st-stage" aria-labelledby={labelId}>
      <header className="sheet-head st-stage-head">
        <p ref={label} id={labelId} className="meta st-stage-label" tabIndex={-1}>
          <span>{place}</span>
          <strong>
            <span className="st-stage-name">{name}</span>
          </strong>
        </p>
        <div className="st-stage-tools">{tools}</div>
      </header>
      <div ref={body} key={mode} className="sheet-body st-stage-body" data-stage={mode}>
        <FlatContext value={true}>{children}</FlatContext>
      </div>
      <footer className="sheet-foot st-stage-foot">{foot}</footer>
    </section>
  );
}
