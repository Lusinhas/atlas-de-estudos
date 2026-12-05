import { ExternalLink } from "lucide-react";
import { Icon } from "~/ui/elements";

export const creditPanel = "art-credits";
const caption = "art-credits-title";

export function Credits() {
  return (
    <section
      id={creditPanel}
      role="dialog"
      popover="auto"
      className="credits"
      aria-labelledby={caption}
    >
      <div className="credit-title">
        <h2 id={caption}>Créditos das ilustrações</h2>
        <button
          type="button"
          popoverTarget={creditPanel}
          popoverTargetAction="hide"
          aria-label="Fechar créditos"
        >
          <Icon name="close" size={16} />
        </button>
      </div>
      <p>
        Ilustrações de{" "}
        <a
          aria-label="Ver coleção de Stickers no Flaticon"
          rel="noreferrer"
          target="_blank"
          href="https://www.flaticon.com/authors/stickers"
        >
          Stickers no Flaticon <ExternalLink size={13} aria-hidden="true" />
        </a>
        .
      </p>
      <p>
        <a href="/art/credits.txt">Consultar obras e licenças</a>.
      </p>
    </section>
  );
}
