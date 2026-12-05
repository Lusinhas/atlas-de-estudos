import { useId } from "react";

import { Icon } from "@/ui/symbols";
import { useCredits } from "./dialog";

export function Credits() {
  const { anchor, trigger, dismiss, open, toggle, close } = useCredits();
  const panel = useId();
  const title = useId();

  return (
    <div className="creditAnchor" ref={anchor}>
      <button
        ref={trigger}
        type="button"
        className="footerCreditLink"
        data-relief=""
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panel}
        aria-haspopup="dialog"
      >
        <span>Créditos das artes</span>
      </button>
      <div
        role="dialog"
        id={panel}
        className="creditPop"
        aria-labelledby={title}
        data-open={open}
        inert={!open}
        aria-hidden={!open}
      >
        <div className="creditCap">
          <h2 id={title}>Créditos das ilustrações</h2>
          <button
            ref={dismiss}
            type="button"
            onClick={close}
            aria-label="Fechar créditos"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
        <p>
          Ilustrações de{" "}
          <a
            href="https://www.flaticon.com/authors/stickers"
            target="_blank"
            rel="noreferrer"
            aria-label="Ver coleção de Stickers no Flaticon"
          >
            Stickers no Flaticon <span aria-hidden="true">↗</span>
          </a>
          .
        </p>
        <p>
          <a href="/art/credits.txt">Consultar obras e licenças</a>.
        </p>
      </div>
    </div>
  );
}
