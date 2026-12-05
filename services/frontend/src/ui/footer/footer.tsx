import { useEffect, useRef, useState } from "react";
import { Brand } from "~/ui/common";
import { Icon } from "~/ui/elements";

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-row">
        <Brand />
        <nav aria-label="Rodapé">
          <a href="/aulas">Aulas</a>
          <a href="/caderno">Meu caderno</a>
          <a href="/sincronizar" className="devices">
            <Icon name="devices" />
            Sincronizar aparelhos
          </a>
          <Credits />
        </nav>
      </div>
    </footer>
  );
}

function Credits() {
  const [open, setOpen] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    function outside(event: PointerEvent) {
      if (!holder.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={holder} className="credit-wrap">
      <button
        type="button"
        ref={trigger}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        Créditos das artes
      </button>
      {open && (
        <div role="dialog" aria-label="Créditos das ilustrações" className="credits">
          <button
            type="button"
            aria-label="Fechar créditos"
            onClick={() => {
              setOpen(false);
              trigger.current?.focus();
            }}
          >
            <Icon name="close" size={16} />
          </button>
          <h2>Créditos das ilustrações</h2>
          <p>
            Ilustrações de{" "}
            <a
              href="https://www.flaticon.com/authors/stickers"
              aria-label="Ver coleção de Stickers no Flaticon"
            >
              Stickers no Flaticon
            </a>
            .
          </p>
          <p>
            <a href="/art/credits.txt">Consultar obras e licenças</a>.
          </p>
        </div>
      )}
    </div>
  );
}
