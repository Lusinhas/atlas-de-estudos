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
    <div className="pr-detail wr-desk">
      <section className="pr-main wr-material" aria-labelledby="proposta-titulo">
        <h2 id="proposta-titulo" className="visually-hidden">
          Proposta de escrita
        </h2>
        <a className="button small wr-jump" href="#rascunho">
          <AtlasIcon name="edit" size={16} />
          Ir ao rascunho
        </a>
        {children}
      </section>
      <Draft id={id} title={title} />
    </div>
  );
}
