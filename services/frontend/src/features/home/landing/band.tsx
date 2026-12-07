import type { ReactNode } from "react";
import { type Model, Scene } from "~/ui/scene";

interface BandProps {
  id: string;
  area: string;
  model: Model;
  label: string;
  title: string;
  heading?: "h2" | "h3";
  tone?: "paper";
  labelled?: boolean;
  children: ReactNode;
}

export function Band(props: BandProps) {
  const { id, area, model, label, title, tone, children } = props;
  const Heading = props.heading ?? "h3";

  return (
    <section
      className="band path"
      data-area={area}
      data-tone={tone}
      aria-labelledby={props.labelled ? id : undefined}
    >
      <div className="wrap band-grid">
        <div className="band-object">
          <Scene model={model} size={384} />
        </div>
        <div className="band-copy">
          <Heading id={id}>{title}</Heading>
          <p className="band-label">{label}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
