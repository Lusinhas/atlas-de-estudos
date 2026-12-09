import { type ReactNode, useRef, useState } from "react";
import { copyLink } from "~/features/writing/copy";
import { swapView } from "~/ui/motion";
import { Draft } from "./draft";

type View = "proposta" | "rascunho";

interface DeskProps {
  id: string;
  title: string;
  path: string;
  copy?: string | null;
  children: ReactNode;
}

const views: [View, string][] = [
  ["proposta", "Proposta"],
  ["rascunho", "Rascunho"],
];

export function Desk({ id, title, path, copy = null, children }: DeskProps) {
  const [view, setView] = useState<View>(copy ? "rascunho" : "proposta");
  const [shown, setShown] = useState(copy);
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
      <Draft
        id={id}
        title={title}
        path={path}
        copy={shown}
        showCopy={(next) => showCopy(next, setShown)}
      />
    </div>
  );
}

function showCopy(next: string | null, setShown: (id: string | null) => void) {
  const address = next ? copyLink(location.pathname, next) : location.pathname;

  history.replaceState(history.state, "", address);
  setShown(next);

  if (!next) {
    document.getElementById("rascunho-titulo")?.focus({ preventScroll: true });
  }
}
