import { listAttempts } from "~/features/notebook/local";
import { Notice, useLoad } from "~/features/notebook/shared";
import { ButtonLink, Illustration } from "~/ui/elements";
import { Mistake } from "./mistake";
import { Counts } from "./reasons";

export function Errors() {
  const { value, error } = useLoad(listAttempts, []);
  const marked = value.filter((row) => row.reason);

  return (
    <section>
      <Notice text={error} />
      {marked.length ? (
        <>
          <Counts items={marked} />
          <div className="nb-section">
            <h2>Questões classificadas</h2>
            <span>
              {marked.length} {marked.length === 1 ? "questão" : "questões"}
            </span>
          </div>
          <div className="nb-records">
            {marked.map((item) => (
              <Mistake key={item.questionId} attempt={item} />
            ))}
          </div>
        </>
      ) : (
        <div className="nb-empty">
          <div className="nb-illustration">
            <Illustration src="/art/sections/notebook-empty.png" />
          </div>
          <div>
            <h2>Nenhuma questão classificada</h2>
            <p>
              Após errar uma questão, registre o motivo da resposta para retomá-la aqui.
            </p>
            <ButtonLink href="/questoes">Praticar questões</ButtonLink>
          </div>
        </div>
      )}
    </section>
  );
}
