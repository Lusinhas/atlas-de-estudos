import { useEffect, useRef } from "react";
import { type Attempt, listAttempts } from "~/features/notebook/local";
import { Notice, Pending, useLoad, useTask } from "~/features/notebook/shared";
import { AtlasIcon, ButtonLink, Illustration, Toast } from "~/ui/elements";
import { Mistake } from "./mistake";
import { Counts } from "./reasons";

export function Errors() {
  const { value, error } = useLoad<Attempt[] | null>(listAttempts, null);
  const marked = value?.filter((row) => row.reason) ?? [];
  const heading = useRef<HTMLHeadingElement>(null);
  const count = useRef(marked.length);
  const task = useTask();

  useEffect(() => {
    const lost =
      marked.length < count.current && document.activeElement === document.body;
    count.current = marked.length;

    if (lost) {
      heading.current?.focus({ preventScroll: true });
    }
  }, [marked.length]);

  return (
    <>
      <Notice text={error} />
      {value === null ? (
        !error && <Pending label="Abrindo o caderno de erros…" />
      ) : marked.length ? (
        <>
          <Counts items={marked} />
          <section className="nb-mistakes" aria-labelledby="nb-mistakes-title">
            <div className="section-head">
              <h2 id="nb-mistakes-title" ref={heading} tabIndex={-1}>
                Questões classificadas
              </h2>
              <p>
                {marked.length} {marked.length === 1 ? "questão" : "questões"}
              </p>
            </div>
            <div className="list nb-list">
              {marked.map((item) => (
                <Mistake key={item.questionId} attempt={item} page={task} />
              ))}
            </div>
          </section>
        </>
      ) : (
        <section className="panel empty nb-empty" aria-labelledby="nb-errors-empty">
          <Illustration
            src="/art/sections/notebook-empty.png"
            as="div"
            className="nb-art"
          />
          <h2 id="nb-errors-empty" ref={heading} tabIndex={-1}>
            Nenhuma questão classificada
          </h2>
          <p>
            Após errar uma questão, registre o motivo da resposta para retomá-la aqui.
          </p>
          <ButtonLink primary href="/questoes">
            <AtlasIcon name="question" size={16} />
            Praticar questões
          </ButtonLink>
        </section>
      )}
      <Toast {...task.notice} />
    </>
  );
}
