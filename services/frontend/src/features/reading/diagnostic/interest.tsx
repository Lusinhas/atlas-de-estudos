import { AtlasIcon } from "~/ui/elements";
import { useProbe } from "./probe";
import { Question } from "./question";

export function Interest({ id }: { id: string }) {
  const probe = useProbe(id);
  const { step, date, move } = probe;

  return (
    <section className="st-panel st-pilot">
      <header className="st-head">
        <h2>
          <AtlasIcon name="adjust" size={16} />
          Antes de estudar juros compostos
        </h2>
      </header>
      <div ref={probe.body} className="st-pilot-body" tabIndex={-1}>
        {step === -1 && (
          <>
            <p>
              Descubra, com duas questões, se convém retomar porcentagens ou potências.
            </p>
            <div className="actions">
              <button type="button" className="button primary" onClick={() => move(0)}>
                Iniciar sondagem
              </button>
              <button type="button" className="button" onClick={() => move(5)}>
                Estudar diretamente
              </button>
            </div>
          </>
        )}
        <Question probe={probe} />
        {step === 5 && (
          <p role="status">
            {date ? "Sondagem concluída." : "Continue a leitura da aula."}
            {date > 0 &&
              date < Number.MAX_SAFE_INTEGER &&
              " Retorne em " +
                new Date(date).toLocaleDateString("pt-BR") +
                " para a questão de juros."}
          </p>
        )}
      </div>
    </section>
  );
}
