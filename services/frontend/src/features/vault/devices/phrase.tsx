import { Fragment, useId, useState } from "react";
import { Fold, useTask } from "~/features/notebook/shared";
import { keyed } from "~/ui/common/keys";
import { Icon, Toast } from "~/ui/elements";

export function Phrase({ phrase = "" }: { phrase?: string }) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  const task = useTask();

  function copy() {
    void task.run(async () => {
      if (!navigator.clipboard) {
        throw new Error("Este navegador não permite copiar a frase.");
      }

      await navigator.clipboard.writeText(phrase);
    }, "Frase copiada.");
  }

  return (
    <section className="window nb-phrase" aria-labelledby={`${panel}-title`}>
      <h3 id={`${panel}-title`} className="window-title">
        <Icon name="key" size={14} />
        Frase de sincronização
      </h3>
      <div className="window-body">
        <p>
          Use a frase para conectar outro aparelho ao mesmo cofre. Guarde-a em um lugar
          privado e não a compartilhe.
        </p>
        <button
          type="button"
          className="button"
          aria-expanded={open}
          aria-controls={panel}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? "hide" : "show"} size={16} />
          {open ? "Ocultar frase de sincronização" : "Mostrar frase de sincronização"}
        </button>
        <Fold open={open} id={panel}>
          <div className="nb-phrase-value">
            <code>
              {keyed(phrase.split("-")).map(({ key, value }, index) => (
                <Fragment key={key}>
                  {index > 0 && "-"}
                  <wbr />
                  {value}
                </Fragment>
              ))}
            </code>
            <button type="button" className="button small" onClick={copy}>
              Copiar frase
            </button>
          </div>
        </Fold>
      </div>
      <Toast {...task.notice} />
    </section>
  );
}
