import { useId } from "react";
import { Icon, usePress } from "~/ui/elements";
import { illustrationCredit } from "~/ui/media";

export function Credits() {
  const id = useId();
  const trigger = usePress<HTMLButtonElement>(true);
  const title = `${id}-heading`;

  return (
    <div className="footer-credits">
      <button
        type="button"
        className="footer-control footer-credit-trigger"
        ref={trigger}
        popoverTarget={id}
        aria-haspopup="dialog"
      >
        Créditos das artes
      </button>
      <div
        id={id}
        popover="auto"
        className="footer-credit-panel"
        role="dialog"
        aria-labelledby={title}
      >
        <header>
          <h2 id={title}>Créditos das ilustrações</h2>
          <button
            type="button"
            popoverTarget={id}
            popoverTargetAction="hide"
            aria-label="Fechar créditos"
          >
            <Icon name="close" size={16} />
          </button>
        </header>
        <p>
          Ilustrações de{" "}
          <a href={illustrationCredit.artistUrl} target="_blank" rel="noreferrer">
            {illustrationCredit.artist} <span aria-hidden="true">↗</span>
          </a>
          .
        </p>
        <p>
          <a href={illustrationCredit.worksUrl}>Consultar obras e licenças</a>.
        </p>
      </div>
    </div>
  );
}
