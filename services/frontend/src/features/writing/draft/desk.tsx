import type { ReactNode } from "react";
import { AtlasIcon } from "~/ui/elements";
import { Draft } from "./draft";

interface DeskProps {
  id: string;
  title: string;
  children: ReactNode;
}

export function Desk({ id, title, children }: DeskProps) {
  return (
    <div className="split wr-desk">
      <section className="stack wr-material" aria-labelledby="proposta-titulo">
        <header className="section-head">
          <h2 id="proposta-titulo">Proposta de escrita</h2>
          <a className="button small wr-jump" href="#rascunho">
            <AtlasIcon name="edit" size={16} />
            Ir ao rascunho
          </a>
        </header>
        {children}
      </section>
      <Draft id={id} title={title} />
    </div>
  );
}
