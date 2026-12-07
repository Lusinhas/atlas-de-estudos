import { type ReactNode, useRef, useState } from "react";
import { swapView } from "~/ui/motion";
import { Draft } from "./draft";

type View = "proposta" | "rascunho";

interface DeskProps {
  id: string;
  title: string;
  path: string;
  children: ReactNode;
}

const views: [View, string][] = [
  ["proposta", "Proposta"],
  ["rascunho", "Rascunho"],
];

export function Desk({ id, title, path, children }: DeskProps) {
  const [view, setView] = useState<View>("proposta");
  const desk = useRef<HTMLDivElement>(null);
  const show = (next: View) => {
    if (desk.current && next !== view) {
      swapView(desk.current, () => setView(next));
    }
  };

  return (
    <div className="wr-desk" data-view={view} ref={desk}>
      <fieldset className="segmented wr-switch">
        <legend className="visually-hidden">Mostrar</legend>
        {views.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            aria-controls={
              value === "proposta" ? "proposta-material" : "rascunho-painel"
            }
            onClick={() => show(value)}
          >
            {label}
          </button>
        ))}
      </fieldset>
      <section
        id="proposta-material"
        className="wr-material"
        aria-labelledby="proposta-titulo"
      >
        <h2 id="proposta-titulo" className="visually-hidden">
          Proposta de escrita
        </h2>
        {children}
      </section>
      <Draft id={id} title={title} path={path} />
    </div>
  );
}
