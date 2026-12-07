import { useEffect, useRef, useState } from "react";
import { readRecord, saveRecord } from "~/features/notebook/local";
import { AtlasIcon } from "~/ui/elements";
import { hints, questions } from "./items";

export function Interest({ id }: { id: string }) {
  const [step, advance] = useState(-1);
  const [choice, choose] = useState(-1);
  const [hint, explain] = useState(false);
  const [date, setDate] = useState(0);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    readRecord("setting", `diagnostic:${id}`)
      .then((v) => {
        const time = Number(v?.due);

        if (time > 0) {
          setDate(time);
          advance(Date.now() >= time ? 4 : 5);
        }
      })
      .catch(() => {});
  }, [id]);

  function move(n: number) {
    body.current?.focus();
    choose(-1);
    explain(false);
    advance(n);
  }

  async function check() {
    if (choice !== 1) {
      body.current?.focus();
      explain(true);
      return;
    }

    if (step === 0 || step === 2) {
      move(1);
      return;
    }

    const due = step === 4 ? Number.MAX_SAFE_INTEGER : Date.now() + 7 * 86400000;
    await saveRecord("setting", `diagnostic:${id}`, { due });
    setDate(due);
    move(5);
  }

  const q = questions[step];

  return (
    <section className="window st-pilot">
      <header className="st-head">
        <h2>
          <AtlasIcon name="adjust" size={16} />
          Antes de estudar juros compostos
        </h2>
      </header>
      <div ref={body} className="st-pilot-body" tabIndex={-1}>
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
        {q && (
          <>
            <h3>{q[0]}</h3>
            <fieldset>
              <legend>{q[1]}</legend>
              {q.slice(2).map((text, i) => (
                <label key={text}>
                  <input
                    type="radio"
                    name="sondagem"
                    checked={i === choice}
                    disabled={hint}
                    onChange={() => choose(i)}
                  />
                  {text}
                </label>
              ))}
            </fieldset>
            {hint ? (
              <>
                <p className="notice">{hints[step % 2]}</p>
                <button
                  type="button"
                  className="button"
                  onClick={() => move(step === 4 ? 4 : 2 + (step % 2))}
                >
                  Tentar outra questão
                </button>
              </>
            ) : (
              <button
                type="button"
                className="button primary"
                disabled={choice < 0}
                onClick={check}
              >
                Conferir resposta
              </button>
            )}
          </>
        )}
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
