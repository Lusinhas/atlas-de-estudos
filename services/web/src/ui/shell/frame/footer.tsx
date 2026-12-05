import { useRef } from "react";
import { NavLink } from "react-router";

import { Brand } from "./brand";
import { Icon } from "./icons";

export function Footer() {
  const credits = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  function showCredits() {
    credits.current?.showModal();
    close.current?.focus();
  }

  return (
    <footer className="atlas-footer">
      <div className="atlas-container atlas-footer-row">
        <Brand />
        <nav aria-label="Rodapé">
          <NavLink to="/aulas">Aulas</NavLink>
          <NavLink to="/caderno">Meu caderno</NavLink>
          <NavLink to="/sincronizar">
            <Icon name="sync" size={16} />
            Sincronizar aparelhos
          </NavLink>
          <button ref={trigger} type="button" onClick={showCredits}>
            Créditos das artes
          </button>
        </nav>
      </div>
      <dialog
        ref={credits}
        className="atlas-credits"
        aria-labelledby="atlas-credit-title"
        onClose={() => trigger.current?.focus()}
      >
        <div className="atlas-credits-heading">
          <h2 id="atlas-credit-title">Créditos das ilustrações</h2>
          <button
            aria-label="Fechar créditos"
            ref={close}
            type="button"
            onClick={() => credits.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        <p>
          Ilustrações de{" "}
          <a
            href="https://www.flaticon.com/authors/stickers"
            target="_blank"
            rel="noreferrer"
          >
            Stickers no Flaticon ↗
          </a>
          . <a href="/art/credits.txt">Ver todos os créditos</a>.
        </p>
      </dialog>
    </footer>
  );
}
