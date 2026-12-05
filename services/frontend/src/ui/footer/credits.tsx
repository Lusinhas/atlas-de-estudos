import { Icon } from "~/ui/elements";

const panel = "art-credits";
const caption = "art-credits-title";

export function Credits() {
  return (
    <div className="credit-wrap">
      <button type="button" popoverTarget={panel}>
        Créditos das artes
      </button>
      <section
        id={panel}
        role="dialog"
        popover="auto"
        className="credits"
        aria-labelledby={caption}
      >
        <div className="credit-title">
          <h2 id={caption}>Créditos das ilustrações</h2>
          <button
            type="button"
            popoverTarget={panel}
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
            Stickers no Flaticon <span aria-hidden="true">↗</span>
          </a>
          .
        </p>
        <p>
          <a href="/art/credits.txt">Consultar obras e licenças</a>.
        </p>
      </section>
    </div>
  );
}
