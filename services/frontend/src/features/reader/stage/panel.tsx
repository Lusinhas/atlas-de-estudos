import type { ReactNode, Ref } from "react";
import { FlatContext } from "~/features/lesson/boxes";
import type { Mode } from "~/features/reader/modes";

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
        <p ref={label} id={labelId} className="st-stage-label" tabIndex={-1}>
          <span key={place} className="st-stage-place arrive">
            {place}
          </span>
          <strong key={mode} className="st-stage-name arrive">
            {name}
          </strong>
        </p>
        <fieldset className="st-stage-tools" aria-label="Ferramentas de leitura">
          {tools}
        </fieldset>
      </header>
      <div ref={body} className="sheet-body st-stage-body" data-stage={mode}>
        <FlatContext key={mode} value={true}>
          {children}
        </FlatContext>
      </div>
      <footer className="sheet-foot st-stage-foot">{foot}</footer>
    </section>
  );
}
